import { catalogTitle, loadPlants, plantCard } from './catalog.js';

const config = window.VIVERO_CONFIG;
const status = document.getElementById('status');
document.getElementById('version').textContent = `vivero-web ${config.version} · ${config.environment}`;

try {
  const plants = await loadPlants(config.apiUrl);
  document.getElementById('plants').innerHTML = plants.map(plantCard).join('');
  document.getElementById('catalog-title').textContent = catalogTitle(plants.length);
  status.textContent = `${plants.length} plantas`;
} catch {
  status.textContent = 'No se ha podido cargar el catálogo. Vuelve a intentarlo en unos minutos.';
}
