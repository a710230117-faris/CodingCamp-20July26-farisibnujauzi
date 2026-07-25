# Design Document

## Overview

Expense & Budget Visualizer is a single-page client-side web app. No build step, no backend. All logic lives in one HTML file, one CSS file, and one JS file. Data persists via LocalStorage.

## File Structure

```
expense-budget-visualizer/
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
```

## Data Models

### Transaction Object

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // item name, max 100 chars
  amount: number,    // positive float, 2 decimal places
  category: string,  // "Food" | "Transport" | "Fun"
  date: string       // ISO 8601 date string, e.g. "2026-07-24"; defaults to today if not supplied
}
```

### LocalStorage

- Key: `"expense_transactions"` — JSON-serialized array of Transaction objects; read on app init, written on every add/edit/delete
- Key: `"expense_theme"` — `"light"` or `"dark"` string; read on app init to restore theme preference

## Components and Interfaces

### HTML Structure (index.html)

```html
<body>
  <header>
    <h1>Expense &amp; Budget Visualizer</h1>
    <div id="balance-display">Total: 0.00</div>
    <button id="theme-toggle">Toggle Dark Mode</button>
  </header>

  <main>
    <section id="form-section">
      <form id="transaction-form">
        <input type="text" id="item-name" placeholder="Item name" />
        <input type="number" id="item-amount" placeholder="Amount" step="0.01" min="0.01" />
        <select id="item-category">
          <option value="">-- Select Category --</option>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Fun">Fun</option>
        </select>
        <input type="date" id="item-date" />
        <button type="submit" id="submit-btn">Add Transaction</button>
        <p id="form-error" class="error hidden"></p>
      </form>
    </section>

    <section id="chart-section">
      <canvas id="pie-chart"></canvas>
      <p id="chart-empty" class="hidden">No spending data yet.</p>
    </section>
  </main>

  <section id="list-section">
    <h2>Transactions</h2>
    <ul id="transaction-list"></ul>
    <!-- Each <li> is built via createElement (not innerHTML) and contains:
         - text nodes for name, formatCurrency(amount), category, date
         - <button data-edit-id="{id}">Edit</button>
         - <button data-id="{id}">Delete</button>
    -->
    <p id="list-empty" class="hidden">No transactions yet.</p>
  </section>

  <div id="storage-error" class="error hidden">Storage unavailable. Data will not be saved.</div>

  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="js/app.js"></script>
</body>
```

### CSS Layout (css/style.css)

- CSS Grid for two-column layout on desktop: form (left) + chart (right)
- Single column on mobile via media query at `640px`
- `#transaction-list`: `max-height: 400px; overflow-y: auto`
- Category color badges: Food = `#4caf50`, Transport = `#2196f3`, Fun = `#ff9800`
- Error messages: red text, `display: none` default via `.hidden { display: none }`
- Clean minimal aesthetic: neutral background, card-style sections with subtle shadow

**Dark Mode (CSS custom properties):**

```css
/* Light theme — defined on :root */
:root {
  --bg-color: #f5f5f5;
  --surface-color: #ffffff;
  --text-color: #212121;
  --border-color: #e0e0e0;
}

/* Dark theme — overrides applied to html[data-theme="dark"] */
[data-theme="dark"] {
  --bg-color: #1a1a2e;
  --surface-color: #16213e;
  --text-color: #eaeaea;
  --border-color: #2a2a4a;
}
```

All color-bearing rules use the CSS custom properties above (e.g., `background: var(--bg-color)`). Switching the `data-theme` attribute on `<html>` is sufficient to flip the entire theme without JavaScript touching individual elements.

## Architecture

Single JS file (`js/app.js`), organized into sections with comments:

### 1. State

```js
let transactions = [];      // in-memory array, synced to LocalStorage
let chartInstance = null;   // Chart.js instance reference
let editingId = null;       // null = add mode; string id = edit mode
```

### 2. LocalStorage Helpers

```js
const STORAGE_KEY = "expense_transactions";
const THEME_KEY   = "expense_theme";

function loadFromStorage()  // JSON.parse; on error → clear key, return []
function saveToStorage()    // JSON.stringify + setItem; on error → show banner
```

### 3. Render Functions

```js
function formatCurrency(amount)  // Intl.NumberFormat(navigator.language, { style:'decimal', minimumFractionDigits:2, maximumFractionDigits:2 }).format(amount)
function renderAll()             // calls renderBalance + renderList + renderChart
function renderBalance()         // sums amounts, formats via formatCurrency, updates #balance-display (no "Rp" prefix)
function renderList()            // clears #transaction-list; rebuilds via createElement + textContent (NOT innerHTML for user data);
                                 // each row shows: name, formatCurrency(amount), category, date, Edit button, Delete button
function renderChart()           // destroy old chartInstance, create new Chart.js pie
```

### 4. Transaction Operations

```js
function addTransaction(name, amount, category, date)            // build obj (date defaults to today if empty), push, saveToStorage, renderAll
function deleteTransaction(id)                                   // filter by id, saveToStorage, renderAll
function updateTransaction(id, name, amount, category, date)     // find by id, replace in array, saveToStorage, renderAll, exitEditMode
```

### 5. Form Handling

```js
function handleFormSubmit(event)   // preventDefault, validate; if editingId !== null → updateTransaction; else → addTransaction; then reset
function showFormError(msg)        // set text + remove .hidden on #form-error
function clearFormError()          // add .hidden to #form-error
function enterEditMode(id)         // populate form fields with transaction values, set editingId = id, set #submit-btn label to "Update Transaction"
function exitEditMode()            // reset form, set editingId = null, restore #submit-btn label to "Add Transaction"
```

### 6. Theme

```js
function loadTheme()    // read THEME_KEY from LocalStorage; apply data-theme attribute to <html>; default to "light"
function toggleTheme()  // flip current data-theme between "light" and "dark"; save new value to LocalStorage
```

### 7. Init

```js
function init() {
  loadTheme();
  transactions = loadFromStorage();
  renderAll();
  // Pre-populate date picker with today's date
  document.getElementById('item-date').valueAsDate = new Date();
  document.getElementById('transaction-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('transaction-list').addEventListener('click', handleListClick);
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}
document.addEventListener('DOMContentLoaded', init);
```

## Event Flow

**Add transaction:**
1. User fills form (name, amount, category, date — date defaults to today) → clicks submit
2. `handleFormSubmit` checks `editingId === null` → validate: name non-empty (≤100 chars), amount > 0, category selected, date valid
3. If invalid → `showFormError(msg)`, stop
4. `addTransaction(name, amount, category, date)` creates `{ id, name, amount, category, date }`
5. Push to `transactions`, `saveToStorage`, `renderAll`
6. `clearFormError`, reset form fields (date re-populates to today)

**Delete transaction:**
1. User clicks delete button (`button[data-id]`)
2. Event delegation on `#transaction-list` via `handleListClick`
3. `deleteTransaction(id)` → filter array
4. `saveToStorage`, `renderAll`

**Edit transaction:**
1. User clicks edit button (`button[data-edit-id]`)
2. `handleListClick` detects `dataset.editId` → calls `enterEditMode(id)`
3. `enterEditMode`: populate form fields, set `editingId = id`, change `#submit-btn` label to "Update Transaction"
4. User modifies fields → clicks submit
5. `handleFormSubmit` checks `editingId !== null` → validate fields
6. If invalid → `showFormError(msg)`, stop
7. `updateTransaction(editingId, name, amount, category, date)` → find by id, replace in array
8. `saveToStorage`, `renderAll`, `exitEditMode`
9. `exitEditMode`: reset form, set `editingId = null`, restore label to "Add Transaction"

**Toggle theme:**
1. User clicks `#theme-toggle`
2. `toggleTheme` reads current `data-theme` on `<html>`
3. Flips value, writes to LocalStorage under `THEME_KEY`, updates `data-theme` attribute
4. CSS custom properties cascade instantly — no DOM re-render needed

## Chart.js Integration

- CDN: `https://cdn.jsdelivr.net/npm/chart.js`
- `renderChart`:
  - If `chartInstance` → `chartInstance.destroy(); chartInstance = null`
  - If no transactions → hide `#pie-chart`, show `#chart-empty`
  - Else → show `#pie-chart`, hide `#chart-empty`, group by category, sum amounts
  - Create `new Chart(ctx, { type: 'pie', data: { labels, datasets: [{ data, backgroundColor }] } })`
- Category colors: `{ Food: '#4caf50', Transport: '#2196f3', Fun: '#ff9800' }`

## Correctness Properties

The following invariants must hold at all times to ensure the app behaves safely and predictably.

| Property | Guarantee |
|---|---|
| XSS Prevention | `renderList` uses `element.textContent` — never `innerHTML` for user-supplied data |
| Data Integrity | All amounts stored as positive floats, validated before save |
| ID Uniqueness | IDs generated via `crypto.randomUUID()` or `Date.now().toString()` |
| Theme Persistence | `data-theme` attribute on `<html>` restored from LocalStorage on every init |
| Storage Safety | All `localStorage` calls wrapped in try/catch; app remains functional if storage is unavailable |
| Edit Atomicity | `updateTransaction` replaces the full object; no partial updates |

## Testing Strategy

| Layer | Approach |
|---|---|
| Unit — LocalStorage helpers | Mock `localStorage`; test parse errors, missing keys, write failures |
| Unit — Validation logic | Test each rule: empty name, name > 100 chars, amount ≤ 0, invalid category, bad date |
| Unit — Transaction operations | Add, delete, update — verify array state and `saveToStorage` calls |
| Unit — formatCurrency | Verify locale-aware formatting for edge cases (0, large numbers, decimals) |
| Integration — renderList | Assert DOM nodes built via `createElement`; verify no `innerHTML` usage |
| Integration — renderChart | Verify `chartInstance.destroy()` called before re-render; empty-state toggle |
| Integration — Theme toggle | Assert `data-theme` flips on `<html>` and value written to `localStorage` |
| E2E (manual) | Add → Edit → Delete flow; page refresh to verify persistence; light/dark toggle |

## Error Handling

| Scenario | Behavior |
|---|---|
| LocalStorage unavailable on read | Catch, show `#storage-error` banner, use empty array |
| Corrupted LocalStorage data | JSON.parse fails → catch, `localStorage.removeItem(key)`, use empty array |
| LocalStorage unavailable on write | Catch, show `#storage-error` banner |
| Form: empty field | Show inline error in `#form-error` |
| Form: amount ≤ 0 or non-numeric | Show validation error, reject submit |
| XSS via user-supplied name | `renderList` assigns `element.textContent = transaction.name` — never uses `innerHTML` for user data; list items are built via `document.createElement` |

## Validation Rules

| Field | Rule |
|---|---|
| Item name | Required, non-empty after `.trim()`, max 100 chars |
| Amount | Required, numeric, must be > 0 |
| Category | Required, must equal `"Food"`, `"Transport"`, or `"Fun"` |
| Date | Required, must be a valid ISO 8601 date string (`YYYY-MM-DD`); if empty on submit, defaults to today's date |