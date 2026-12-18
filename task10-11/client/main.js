import {
  getCategories,
  addCategory,
  getTransactions,
  addTransaction,
  editTransaction,
  removeTransaction,
} from './api.js';
import {
  showError,
  hideError,
  setTheme,
  renderCategories,
  renderSummary,
  renderTransactions,
} from './ui.js';

const STORAGE_KEY = 'zen_money_settings';
let categories = [];
let editingId = null;

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { dark: false, filters: {} };
  } catch {
    return { dark: false, filters: {} };
  }
}

let settings = loadSettings();

function saveSettings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function getFilters() {
  return {
    type: document.getElementById('filterType').value,
    category_id: document.getElementById('filterCategory').value,
    from: document.getElementById('filterFrom').value,
    to: document.getElementById('filterTo').value,
  };
}

function resetForm() {
  editingId = null;
  document.getElementById('transactionForm').reset();
  document.getElementById('dateInput').value = new Date().toISOString().slice(0, 10);
  document.getElementById('submitBtn').textContent = 'Добавить';
  document.getElementById('cancelEditBtn').classList.add('hidden');
  renderCategories(categories, document.getElementById('typeSelect').value, settings.filters.category_id);
}

async function refreshTransactions() {
  hideError();
  const filters = getFilters();
  settings.filters = filters;
  saveSettings();

  try {
    const items = await getTransactions(filters);
    renderSummary(items);
    renderTransactions(items, startEdit, handleDelete);
  } catch (err) {
    showError(err.message);
  }
}

function startEdit(t) {
  editingId = t.id;
  document.getElementById('typeSelect').value = t.type;
  renderCategories(categories, t.type, settings.filters.category_id);
  document.getElementById('categorySelect').value = String(t.category_id);
  document.getElementById('amountInput').value = t.amount;
  document.getElementById('dateInput').value = t.date;
  document.getElementById('commentInput').value = t.comment || '';
  document.getElementById('submitBtn').textContent = 'Сохранить';
  document.getElementById('cancelEditBtn').classList.remove('hidden');
}

async function handleDelete(id) {
  hideError();
  try {
    await removeTransaction(id);
    if (editingId === id) resetForm();
    await refreshTransactions();
  } catch (err) {
    showError(err.message);
  }
}

async function start() {
  setTheme(Boolean(settings.dark));
  document.getElementById('filterType').value = settings.filters.type || '';
  document.getElementById('filterCategory').value = settings.filters.category_id || '';
  document.getElementById('filterFrom').value = settings.filters.from || '';
  document.getElementById('filterTo').value = settings.filters.to || '';
  document.getElementById('dateInput').value = new Date().toISOString().slice(0, 10);

  document.getElementById('themeBtn').onclick = () => {
    settings.dark = !settings.dark;
    saveSettings();
    setTheme(settings.dark);
  };

  document.getElementById('typeSelect').onchange = (e) => {
    renderCategories(categories, e.target.value, settings.filters.category_id);
  };

  document.getElementById('cancelEditBtn').onclick = resetForm;

  document.getElementById('transactionForm').onsubmit = async (e) => {
    e.preventDefault();
    hideError();

    const body = {
      amount: Number(document.getElementById('amountInput').value),
      category_id: Number(document.getElementById('categorySelect').value),
      date: document.getElementById('dateInput').value,
      comment: document.getElementById('commentInput').value.trim(),
    };

    try {
      if (editingId) await editTransaction(editingId, body);
      else await addTransaction(body);
      resetForm();
      await refreshTransactions();
    } catch (err) {
      showError(err.message);
    }
  };

  document.getElementById('categoryForm').onsubmit = async (e) => {
    e.preventDefault();
    hideError();

    const name = document.getElementById('categoryNameInput').value.trim();
    const type = document.getElementById('categoryTypeSelect').value;

    try {
      await addCategory({ name, type });
      document.getElementById('categoryForm').reset();
      categories = await getCategories();
      renderCategories(categories, document.getElementById('typeSelect').value, settings.filters.category_id);
    } catch (err) {
      showError(err.message);
    }
  };

  ['filterType', 'filterCategory', 'filterFrom', 'filterTo'].forEach((id) => {
    document.getElementById(id).onchange = refreshTransactions;
  });

  document.getElementById('resetFiltersBtn').onclick = () => {
    ['filterType', 'filterCategory', 'filterFrom', 'filterTo'].forEach((id) => {
      document.getElementById(id).value = '';
    });
    refreshTransactions();
  };

  try {
    categories = await getCategories();
    renderCategories(categories, document.getElementById('typeSelect').value, settings.filters.category_id);
    await refreshTransactions();
  } catch (err) {
    showError(err.message);
  }
}

start();