# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a single-page expense tracker using plain HTML, CSS, and Vanilla JavaScript. No build step or backend — Chart.js is loaded via CDN, and data is persisted via LocalStorage. The implementation is broken into incremental steps: scaffold, markup, styles, state/storage, rendering, transaction operations, form handling, and wiring.

## Tasks

- [x] 1. Scaffold project structure and create empty files
  - Create `css/` directory and empty `css/style.css`
  - Create `js/` directory and empty `js/app.js`
  - Create `index.html` at the project root
  - _Requirements: 8.1, 8.2, 8.3_

- [x] 2. Build index.html document structure
  - [x] 2.1 Write the full HTML skeleton in `index.html`
    - Add `<header>` with `<h1>` title and `<div id="balance-display">Total: Rp 0.00</div>`
    - Add `<main>` containing `#form-section` (form with `#item-name`, `#item-amount`, `#item-category` dropdown, submit button, `#form-error`) and `#chart-section` (`<canvas id="pie-chart">`, `#chart-empty`)
    - Add `#list-section` with `<ul id="transaction-list">` and `#list-empty`
    - Add `<div id="storage-error">` banner
    - Link Chart.js CDN script and `js/app.js` at bottom of `<body>`
    - Link `css/style.css` in `<head>`
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.3, 3.1, 4.1, 8.3_

- [x] 3. Implement CSS layout and visual styles in `css/style.css`
  - [x] 3.1 Implement base layout and typography
    - Set neutral background and base font
    - Style `<header>` with title and balance display prominently at top
    - Add `.hidden { display: none }` utility class
    - Add `.error` style: red text color
    - _Requirements: 3.1, 5.3, 8.1_

  - [x] 3.2 Implement two-column grid layout and card sections
    - CSS Grid for `<main>`: two-column on desktop (form left, chart right)
    - Media query at `640px` collapsing to single-column
    - Card-style sections: white background, subtle box-shadow, padding
    - _Requirements: 7.1, 8.1_

  - [x] 3.3 Implement TransactionList and category badge styles
    - `#transaction-list`: `max-height: 400px; overflow-y: auto`
    - Category color badges: Food = `#4caf50`, Transport = `#2196f3`, Fun = `#ff9800`
    - Style delete button per list item
    - _Requirements: 2.1, 2.2, 2.3, 8.1_

- [x] 4. Implement state and LocalStorage helpers in `js/app.js`
  - [x] 4.1 Define state variables and constants
    - Declare `let transactions = []` and `let chartInstance = null`
    - Define `STORAGE_KEY = "expense_transactions"` and category color map
    - _Requirements: 5.1, 5.2_

  - [x] 4.2 Implement `loadFromStorage()` and `saveToStorage()`
    - `loadFromStorage`: `JSON.parse(localStorage.getItem(STORAGE_KEY))`; on any error — show `#storage-error`, `localStorage.removeItem(key)`, return `[]`
    - `saveToStorage`: `JSON.stringify` + `localStorage.setItem`; on error — show `#storage-error` banner
    - _Requirements: 5.1, 5.2, 5.3_

- [x] 5. Implement render functions in `js/app.js`
  - [x] 5.1 Implement `renderBalance()`
    - Sum all `transaction.amount` values
    - Format to 2 decimal places, update `#balance-display` text
    - Show `Rp 0.00` when no transactions exist
    - _Requirements: 3.1, 3.4_

  - [x] 5.2 Implement `renderList()`
    - Clear `#transaction-list` innerHTML
    - If empty: show `#list-empty`, hide list; else hide `#list-empty`, show list
    - For each transaction render `<li>` with item name, formatted amount, category badge, and delete `<button data-id="{id}">`
    - _Requirements: 2.1, 2.3_

  - [x] 5.3 Implement `renderChart()`
    - If `chartInstance` exists: call `chartInstance.destroy(); chartInstance = null`
    - If no transactions: hide `#pie-chart`, show `#chart-empty`, return
    - Group transactions by category and sum amounts
    - Build labels/data arrays only for categories with data (exclude zero-value categories)
    - Create `new Chart(ctx, { type: 'pie', data: { labels, datasets: [{ data, backgroundColor }] } })`
    - Assign result to `chartInstance`
    - _Requirements: 4.1, 4.4, 4.5_

  - [x] 5.4 Implement `renderAll()`
    - Call `renderBalance()`, `renderList()`, `renderChart()` in sequence
    - _Requirements: 3.2, 3.3, 4.2, 4.3_

- [x] 6. Implement transaction operations in `js/app.js`
  - [x] 6.1 Implement `addTransaction(name, amount, category)`
    - Generate `id` via `crypto.randomUUID()` (fallback: `Date.now().toString()`)
    - Push `{ id, name, amount: parseFloat(amount), category }` to `transactions`
    - Call `saveToStorage()` then `renderAll()`
    - _Requirements: 1.4, 3.2, 4.2, 5.2_

  - [x] 6.2 Implement `deleteTransaction(id)`
    - Filter `transactions` to exclude the matching `id`
    - Call `saveToStorage()` then `renderAll()`
    - _Requirements: 2.4, 3.3, 4.3, 5.2_

- [x] 7. Implement form validation and submit handler in `js/app.js`
  - [x] 7.1 Implement `showFormError(msg)` and `clearFormError()`
    - `showFormError`: set `#form-error` `textContent = msg`, remove `.hidden`
    - `clearFormError`: add `.hidden` to `#form-error`
    - _Requirements: 1.5_

  - [x] 7.2 Implement `handleFormSubmit(event)`
    - Call `event.preventDefault()` and `clearFormError()`
    - Read and trim `#item-name` value; if empty or > 100 chars → `showFormError`, return
    - Parse `#item-amount` value; if not a positive number → `showFormError`, return
    - Read `#item-category` value; if not one of `Food/Transport/Fun` → `showFormError`, return
    - Call `addTransaction(name, amount, category)`
    - Reset all form fields to defaults
    - _Requirements: 1.4, 1.5, 1.6_

- [x] 8. Implement event listeners and `init()` in `js/app.js`
  - [x] 8.1 Implement `handleListClick(event)` for delete event delegation
    - Check `event.target.matches('button[data-id]')`
    - Extract `id` from `event.target.dataset.id`
    - Call `deleteTransaction(id)`
    - _Requirements: 2.4_

  - [x] 8.2 Implement `init()` and wire DOMContentLoaded
    - `transactions = loadFromStorage()`
    - Call `renderAll()`
    - Attach `handleFormSubmit` to `#transaction-form` `submit` event
    - Attach `handleListClick` to `#transaction-list` `click` event (delegation)
    - Bind `document.addEventListener('DOMContentLoaded', init)`
    - _Requirements: 1.4, 2.4, 5.1_

- [x] 9. Checkpoint — open in browser and verify all features
  - Open `index.html` directly in Chrome, Firefox, Edge, or Safari
  - Verify: add transaction updates list, balance, and chart immediately
  - Verify: delete transaction updates list, balance, and chart immediately
  - Verify: refresh page restores all transactions from LocalStorage
  - Verify: form rejects empty fields and non-positive amounts with visible error messages
  - Verify: chart shows empty state when no transactions exist
  - Verify: layout is responsive at mobile width (≤640px)
  - _Requirements: 1.4, 1.5, 1.6, 2.1–2.4, 3.1–3.4, 4.1–4.5, 5.1–5.3, 6.1, 7.1, 7.2_

- [x] 10. Add date field to transactions
  - [x] 10.1 Add `<input type="date" id="item-date">` to the form in `index.html`; pre-populate with today's date in `init()` via `document.getElementById('item-date').valueAsDate = new Date()`
    - _Requirements: 1.4, 1.5_
  - [x] 10.2 Update `addTransaction(name, amount, category, date)` — add `date` parameter; store as ISO 8601 string; default to today if empty
    - _Requirements: 1.4, 2.1_
  - [x] 10.3 Update `handleFormSubmit` — read `#item-date`, validate it is a non-empty valid date, pass to `addTransaction`
    - _Requirements: 1.5_
  - [x] 10.4 Update `renderList` — show `transaction.date` per row alongside name, amount, category
    - _Requirements: 2.1_
  - [x] 10.5 Update Transaction object stored in LocalStorage to include `date` field
    - _Requirements: 2.1_

- [x] 11. Implement edit transaction functionality
  - [x] 11.1 Add `let editingId = null` state variable and `id="submit-btn"` to the submit button in `index.html`
    - _Requirements: 9.1_
  - [x] 11.2 Implement `enterEditMode(id)` — populate all form fields (name, amount, category, date) with transaction values; set `editingId = id`; change `#submit-btn` label to "Update Transaction"
    - _Requirements: 9.2, 9.3_
  - [x] 11.3 Implement `exitEditMode()` — reset form fields; set `editingId = null`; restore `#submit-btn` label to "Add Transaction"; re-set date to today
    - _Requirements: 9.6_
  - [x] 11.4 Implement `updateTransaction(id, name, amount, category, date)` — find by id, replace in `transactions` array, call `saveToStorage()`, `renderAll()`, `exitEditMode()`
    - _Requirements: 9.4, 9.5_
  - [x] 11.5 Update `handleFormSubmit` — if `editingId !== null` call `updateTransaction`; else call `addTransaction`
    - _Requirements: 9.4, 9.5_
  - [x] 11.6 Add edit `<button data-edit-id>` per row in `renderList`; update `handleListClick` to detect `dataset.editId` and call `enterEditMode(id)`
    - _Requirements: 9.1, 9.2_

- [x] 12. Implement dark mode theme toggle
  - [x] 12.1 Add `<button id="theme-toggle">` in `<header>` in `index.html`
    - _Requirements: 10.1_
  - [x] 12.2 Define CSS custom properties on `:root` for light theme (`--bg-color`, `--surface-color`, `--text-color`, `--border-color`); add `[data-theme="dark"]` overrides (`#1a1a2e`, `#16213e`, `#eaeaea`, `#2a2a4a`); update all color rules to use `var(--*)` properties
    - _Requirements: 10.2, 10.3_
  - [x] 12.3 Implement `loadTheme()` — read `"expense_theme"` from LocalStorage; apply `data-theme` attribute to `<html>`; default to `"light"` if absent
    - _Requirements: 10.5_
  - [x] 12.4 Implement `toggleTheme()` — flip `data-theme`, save to LocalStorage; attach to `#theme-toggle` click in `init()`
    - _Requirements: 10.2, 10.3, 10.4_

- [x] 13. Refactor renderList for XSS prevention / input sanitization
  - [x] 13.1 Refactor `renderList` to build each `<li>` via `document.createElement`; assign all user-supplied values (name, category, date) via `element.textContent` — never via `innerHTML` string interpolation
    - _Requirements: 1.9, 9.7_
  - [x] 13.2 Verify no other render path uses `innerHTML` with user-supplied data; fix any found
    - _Requirements: 1.9, 9.7_

- [x] 14. Implement Intl.NumberFormat currency formatting and UUID fallback
  - [x] 14.1 Implement `formatCurrency(amount)` using `new Intl.NumberFormat(navigator.language, { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)`; replace hardcoded `"Rp"` prefix + manual formatting in `renderBalance` and `renderList`
    - _Requirements: 2.1, 3.1_
  - [x] 14.2 Replace `crypto.randomUUID()` in `addTransaction` with a robust fallback: `typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)`
    - _Requirements: 2.1, 3.1_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP. No property-based tests are included since the design document contains no Correctness Properties section.
- All state changes go through `saveToStorage` + `renderAll` to keep the UI and storage in sync.
- `renderChart` always destroys the previous Chart.js instance before creating a new one to prevent memory leaks and canvas re-use errors.
- Event delegation on `#transaction-list` means delete buttons work on dynamically rendered list items without re-binding listeners.
- Each task references specific requirements for traceability.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1"] },
    { "id": 1, "tasks": ["3.1", "4.1"] },
    { "id": 2, "tasks": ["3.2", "3.3", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3", "6.1", "6.2", "7.1"] },
    { "id": 4, "tasks": ["5.4", "7.2"] },
    { "id": 5, "tasks": ["8.1"] },
    { "id": 6, "tasks": ["8.2"] },
    { "id": 7, "tasks": ["10.1", "10.2", "10.3", "10.4", "10.5", "11.1", "11.2", "11.3", "11.4", "11.5", "11.6", "12.1", "12.2", "12.3", "12.4", "13.1", "13.2", "14.1", "14.2"] }
  ]
}
```
