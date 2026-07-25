// === State ===
let transactions = [];      // in-memory array, synced to LocalStorage
let chartInstance = null;   // Chart.js instance reference
let editingId = null;       // null = add mode; string id = edit mode

// === Constants ===
const STORAGE_KEY = "expense_transactions";
const THEME_KEY   = "expense_theme";

const CATEGORY_COLORS = {
  Food: '#4caf50',
  Transport: '#2196f3',
  Fun: '#ff9800'
};

// === LocalStorage Helpers ===
function loadFromStorage() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Defensive: if result is not an array (null, object, number, etc.), treat as empty
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (e) {
    // JSON.parse error (corrupted data) or localStorage unavailable
    document.getElementById('storage-error').classList.remove('hidden');
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    // localStorage unavailable on write
    document.getElementById('storage-error').classList.remove('hidden');
  }
}

// === Render Functions ===

function formatCurrency(amount) {
  return new Intl.NumberFormat(navigator.language, {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function renderBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  document.getElementById('balance-display').textContent =
    'Total: ' + formatCurrency(total);
}

function renderList() {
  const list = document.getElementById('transaction-list');
  const empty = document.getElementById('list-empty');

  list.innerHTML = '';

  if (transactions.length === 0) {
    empty.classList.remove('hidden');
    list.classList.add('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.classList.remove('hidden');

  transactions.forEach(function (t) {
    const li = document.createElement('li');

    const nameSpan = document.createElement('span');
    nameSpan.textContent = t.name;

    const amountSpan = document.createElement('span');
    amountSpan.textContent = formatCurrency(t.amount);

    const badge = document.createElement('span');
    badge.textContent = t.category;
    badge.classList.add('category-badge');
    badge.style.backgroundColor = CATEGORY_COLORS[t.category] || '#999';

    const dateSpan = document.createElement('span');
    dateSpan.textContent = t.date || '';
    dateSpan.classList.add('transaction-date');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.dataset.editId = t.id;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.dataset.id = t.id;

    li.appendChild(nameSpan);
    li.appendChild(amountSpan);
    li.appendChild(badge);
    li.appendChild(dateSpan);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    list.appendChild(li);
  });
}

function renderChart() {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const canvas = document.getElementById('pie-chart');
  const chartEmpty = document.getElementById('chart-empty');

  if (transactions.length === 0) {
    canvas.classList.add('hidden');
    chartEmpty.classList.remove('hidden');
    return;
  }

  canvas.classList.remove('hidden');
  chartEmpty.classList.add('hidden');

  // Group by category and sum amounts
  const totals = {};
  transactions.forEach(function (t) {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  // Build labels/data only for categories that have a non-zero total
  const labels = [];
  const data = [];
  const backgroundColor = [];

  Object.keys(totals).forEach(function (category) {
    if (totals[category] > 0) {
      labels.push(category);
      data.push(totals[category]);
      backgroundColor.push(CATEGORY_COLORS[category] || '#999');
    }
  });

  const ctx = canvas.getContext('2d');
  chartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: backgroundColor
      }]
    }
  });
}

function renderAll() {
  renderBalance();
  renderList();
  renderChart();
}

// === Transaction Operations ===

function addTransaction(name, amount, category, date) {
  const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);

  const transactionDate = date || new Date().toISOString().slice(0, 10);

  transactions.push({
    id: id,
    name: name,
    amount: parseFloat(amount),
    category: category,
    date: transactionDate
  });

  saveToStorage();
  renderAll();
}

function deleteTransaction(id) {
  transactions = transactions.filter(function (t) {
    return t.id !== id;
  });

  saveToStorage();
  renderAll();
}

function updateTransaction(id, name, amount, category, date) {
  const index = transactions.findIndex(function (t) {
    return t.id === id;
  });
  if (index === -1) return;

  transactions[index] = {
    id: id,
    name: name,
    amount: parseFloat(amount),
    category: category,
    date: date
  };

  saveToStorage();
  renderAll();
  exitEditMode();
}

// === Form Handling ===

function showFormError(msg) {
  const errorEl = document.getElementById('form-error');
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
}

function clearFormError() {
  document.getElementById('form-error').classList.add('hidden');
}

function enterEditMode(id) {
  const transaction = transactions.find(function (t) {
    return t.id === id;
  });
  if (!transaction) return;

  document.getElementById('item-name').value = transaction.name;
  document.getElementById('item-amount').value = transaction.amount;
  document.getElementById('item-category').value = transaction.category;
  document.getElementById('item-date').value = transaction.date;

  editingId = id;
  document.getElementById('submit-btn').textContent = 'Update Transaction';
}

function exitEditMode() {
  document.getElementById('item-name').value = '';
  document.getElementById('item-amount').value = '';
  document.getElementById('item-category').value = '';
  document.getElementById('item-date').valueAsDate = new Date();

  editingId = null;
  document.getElementById('submit-btn').textContent = 'Add Transaction';
}

function handleFormSubmit(event) {
  event.preventDefault();
  clearFormError();

  // Validate item name
  const nameInput = document.getElementById('item-name');
  const name = nameInput.value.trim();
  if (name === '') {
    showFormError('Item name is required.');
    return;
  }
  if (name.length > 100) {
    showFormError('Item name must not exceed 100 characters.');
    return;
  }

  // Validate amount
  const amountInput = document.getElementById('item-amount');
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    showFormError('Amount must be a positive number.');
    return;
  }

  // Validate category
  const categoryInput = document.getElementById('item-category');
  const category = categoryInput.value;
  const validCategories = ['Food', 'Transport', 'Fun'];
  if (!validCategories.includes(category)) {
    showFormError('Please select a valid category (Food, Transport, or Fun).');
    return;
  }

  // Validate date — must be non-empty and a valid ISO 8601 YYYY-MM-DD string
  const dateInput = document.getElementById('item-date');
  const date = dateInput.value;
  const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!date || !isoDatePattern.test(date) || isNaN(Date.parse(date))) {
    showFormError('Please select a valid date.');
    return;
  }

  // All valid — add or update, then reset
  if (editingId !== null) {
    updateTransaction(editingId, name, amount, category, date);
  } else {
    addTransaction(name, amount, category, date);

    // Reset form fields to defaults
    nameInput.value = '';
    amountInput.value = '';
    categoryInput.value = '';
    dateInput.valueAsDate = new Date();
  }
}

// === Event Listeners ===

// Event delegation handler for edit and delete buttons in the transaction list
function handleListClick(event) {
  if (event.target.matches('button[data-id]')) {
    const id = event.target.dataset.id;
    deleteTransaction(id);
  } else if (event.target.matches('button[data-edit-id]')) {
    const id = event.target.dataset.editId;
    enterEditMode(id);
  }
}

// === Theme ===

/**
 * loadTheme() — Requirements 10.5
 * Read THEME_KEY from LocalStorage; apply data-theme attribute to <html>.
 * Defaults to "light" if the key is absent or the value is null/undefined.
 */
function loadTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const theme = (stored === 'dark' || stored === 'light') ? stored : 'light';
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * toggleTheme() — Requirements 10.2, 10.3, 10.4
 * Flip the current data-theme between "light" and "dark",
 * save the new value to LocalStorage, and update the attribute.
 */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const newTheme = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, newTheme);
  document.documentElement.setAttribute('data-theme', newTheme);
}

// === Init ===

function init() {
  loadTheme();
  transactions = loadFromStorage();
  renderAll();
  document.getElementById('item-date').valueAsDate = new Date();
  document.getElementById('transaction-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('transaction-list').addEventListener('click', handleListClick);
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}

document.addEventListener('DOMContentLoaded', init);
