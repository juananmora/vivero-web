import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
const html = read('index.html');
const header = html.match(/<header[\s\S]*?<\/header>/)[0];
const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];

const variables = Object.fromEntries([...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]));
const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({
  selectors: m[1].split(',').map((s) => s.trim()),
  body: m[2],
}));
const findRule = (selector) => {
  const rule = rules.find((r) => r.selectors.includes(selector));
  assert.ok(rule, `falta la regla ${selector}`);
  return rule.body;
};

const channel = (hex, at) => {
  const c = parseInt(hex.slice(at, at + 2), 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const colorOf = (name) => {
  assert.ok(variables[name], `falta la variable --${name}`);
  return variables[name];
};

test('uses the brand palette and drops the previous one', () => {
  for (const old of ['--leaf', '--soil', '--paper', '--card']) {
    assert.ok(!css.includes(old), `sigue la variable anterior ${old}`);
  }
  assert.ok(colorOf('accent'));
  assert.match(findRule('a'), /var\(--accent\)/);
  assert.match(findRule('.price'), /var\(--accent\)/);
});

test('uses system fonts only, with one family for body and titles', () => {
  assert.ok(!/@font-face/.test(css), 'no debe declarar @font-face');
  assert.ok(!/url\(/.test(css), 'no debe referenciar ficheros con url()');
  assert.match(css, /--font:\s*[^;]*sans-serif/);
  assert.match(findRule('body'), /font-family:\s*var\(--font\)/);
  assert.match(findRule('h1'), /font-family:\s*var\(--font\)/);
});

test('cards, price and status message have the brand style', () => {
  const card = findRule('.card');
  assert.match(card, /border:/);
  assert.match(card, /border-radius:/);
  assert.match(card, /padding:/);
  assert.match(findRule('.card h2'), /color:/);
  assert.match(findRule('.card i'), /color:/);
  assert.match(findRule('.price'), /font-weight:/);
  assert.match(findRule('#status'), /background:/);
});

test('links and buttons show a visible focus indicator', () => {
  for (const selector of ['a:focus-visible', 'button:focus-visible']) {
    assert.match(findRule(selector), /outline:\s*\d+px solid/, `${selector} sin indicador de foco`);
  }
});

test('text and control colours meet WCAG AA', () => {
  const pairs = [
    ['text', 'bg', 4.5],
    ['muted', 'bg', 4.5],
    ['accent', 'bg', 4.5],
    ['text', 'surface', 4.5],
    ['muted', 'surface', 4.5],
    ['brand-text', 'brand-bg', 4.5],
    ['focus', 'bg', 3],
  ];
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(colorOf(fg), colorOf(bg));
    assert.ok(ratio >= min, `--${fg} sobre --${bg} da ${ratio.toFixed(2)}:1, mínimo ${min}:1`);
  }
});

test('index.html has the brand marker, title, subtitle and version slot', () => {
  assert.ok(!/<img\b/i.test(header), 'la cabecera no debe contener imágenes de logotipo');
  assert.match(header, /<span class="brand-mark">Vivero demo<\/span>/);
  assert.match(header, /<h1>Vivero<\/h1>/);
  assert.match(header, /<p>Plantas para cada rincón de casa<\/p>/);
  assert.match(footer, /id="version"/);
});

test('catalog subtitle is present right after the title', () => {
  const main = html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.match(
    main,
    /<h2 id="catalog-title">[^<]*<\/h2>\s*<p id="catalog-subtitle">Cat\u00e1logo actualizado a diario<\/p>/,
    'el subt\u00edtulo debe aparecer inmediatamente despu\u00e9s de #catalog-title',
  );
});

test('catalog subtitle has a smaller font size than the catalog title', () => {
  const titleRule = findRule('#catalog-title');
  const subtitleRule = findRule('#catalog-subtitle');
  const titleSize = titleRule.match(/font-size:\s*([\d.]+)rem/);
  const subtitleSize = subtitleRule.match(/font-size:\s*([\d.]+)rem/);
  assert.ok(titleSize, 'falta font-size en #catalog-title');
  assert.ok(subtitleSize, 'falta font-size en #catalog-subtitle');
  assert.ok(
    parseFloat(subtitleSize[1]) < parseFloat(titleSize[1]),
    'el font-size de #catalog-subtitle debe ser menor que el de #catalog-title',
  );
});

test('footer states that the demo is fictitious and not an Accenture product', () => {
  assert.match(footer, /datos ficticios/);
  assert.match(footer, /[Nn]o es un producto de Accenture/);
});

test('footer shows the catalogue brand text', () => {
  assert.match(footer, /Vivero · catálogo de plantas/);
});

test('any logo file in public/ is served with a non-empty alt text', () => {
  const logos = readdirSync(new URL('../public/', import.meta.url)).filter((f) => /logo/i.test(f));
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  if (logos.length === 0) {
    assert.equal(images.length, 0, 'sin fichero de logotipo no debe haber <img>');
    return;
  }
  for (const img of images) {
    assert.match(img, /alt="[^"]+"/, `alt vacío en ${img}`);
  }
});
