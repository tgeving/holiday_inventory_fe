import { ApiItem } from '../api/apiItems';
import { Item } from '../types/itemTypes';

const api = new ApiItem(import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001');

const searchInput = document.querySelector<HTMLInputElement>('[data-testid="item-search"]');
const statusEl = document.querySelector<HTMLParagraphElement>('[data-testid="status-message"]');
const tbodyEl = document.querySelector<HTMLTableSectionElement>('[data-testid="items-tbody"]');
const catButtons = document.querySelectorAll<HTMLButtonElement>('.cat-tab');

const DEFAULT_CATEGORY = 'all';
let allItems: Item[] = [];
let activeCategory =
  new URLSearchParams(window.location.search).get('category') ?? DEFAULT_CATEGORY;

function renderItems(items: Item[]): void {
  if (!tbodyEl || !statusEl) return;

  tbodyEl.innerHTML = '';
  statusEl.classList.remove('error');

  if (items.length === 0) {
    statusEl.textContent = 'No items found.';
    return;
  }

  statusEl.textContent = `Showing ${items.length} item(s).`;

  for (const item of items) {
    const row = document.createElement('tr');
    row.dataset.testid = 'item-row';

    const idCell = document.createElement('td');
    idCell.id = `item_id_${item.item_id}`;
    idCell.textContent = String(item.item_id);

    const nameCell = document.createElement('td');
    nameCell.textContent = item.item_name;

    const manufacturerCell = document.createElement('td');
    manufacturerCell.id = `manufacturer_name_${item.manufacturer_name}`;
    manufacturerCell.textContent = item.manufacturer_name ?? '—';

    const collectionCell = document.createElement('td');
    collectionCell.id = `collection_name_${item.collection_name}`;
    collectionCell.textContent = item.collection_name ?? '—';

    const categoryCell = document.createElement('td');
    categoryCell.id = `category_name_${item.category_name}`;
    categoryCell.textContent = item.category_name ?? '—';

    const binCell = document.createElement('td');
    binCell.textContent = item.bin_id != null ? String(item.bin_id) : '—';

    row.append(idCell, nameCell, manufacturerCell, collectionCell, categoryCell, binCell);
    tbodyEl.appendChild(row);
  }
}

function applyFilters(): void {
  const query = searchInput?.value.trim().toLowerCase() ?? '';

  const filtered = allItems.filter((item) => {
    const matchesCategory =
      activeCategory === DEFAULT_CATEGORY || item.category_name === activeCategory;
    const matchesSearch =
      !query || item.item_name.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  renderItems(filtered);
}

function setActiveCategory(category: string, updateUrl = true): void {
  const isValid = Array.from(catButtons).some(
    (btn) => btn.dataset.category === category
  );
  activeCategory = isValid ? category : DEFAULT_CATEGORY;

  catButtons.forEach((btn) => {
    const isActive = btn.dataset.category === activeCategory;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  if (updateUrl) {
    const url = new URL(window.location.href);
    if (activeCategory === DEFAULT_CATEGORY) {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', activeCategory);
    }
    window.history.pushState({ category: activeCategory }, '', url);
  }

  applyFilters();
}

async function initItemsPage(): Promise<void> {
  try {
    allItems = await api.getAllItems();
    setActiveCategory(activeCategory, false);
  } catch (err) {
    if (statusEl) {
      statusEl.classList.add('error');
      statusEl.textContent =
        err instanceof Error ? `Error loading items: ${err.message}` : 'Error loading items.';
    }
  }
}

searchInput?.addEventListener('input', applyFilters);

catButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.category ?? DEFAULT_CATEGORY;
    if (next !== activeCategory) {
      setActiveCategory(next, true);
    }
  });
});

window.addEventListener('popstate', () => {
  const fromUrl =
    new URLSearchParams(window.location.search).get('category') ??
    DEFAULT_CATEGORY;
  setActiveCategory(fromUrl, false);
});

void initItemsPage();