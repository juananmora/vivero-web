export const formatPrice = (price) => `${price.toFixed(2).replace('.', ',')} €`;

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => escapes[char]);

const LIGHT = { sol: '☀️ Sol', semisombra: '⛅ Semisombra', sombra: '🌥️ Sombra' };

export const plantCard = (plant) =>
  `<li class="card">
    <h2>${escapeHtml(plant.name)}</h2>
    <i>${escapeHtml(plant.species)}</i>
    <p>${LIGHT[plant.light] ?? escapeHtml(plant.light)} · Riego ${escapeHtml(plant.watering)}</p>
    <p class="price">${formatPrice(plant.price)}</p>
  </li>`;

export const catalogTitle = (count) => {
  if (count === 0) return 'Catálogo (sin plantas)';
  if (count === 1) return 'Catálogo (1 planta)';
  return `Catálogo (${count} plantas)`;
};

export const loadPlants = async (apiUrl, fetchImpl = fetch) => {
  const response = await fetchImpl(`${apiUrl}/api/plants`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()).plants;
};
