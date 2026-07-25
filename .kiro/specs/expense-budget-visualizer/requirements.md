# Requirements Document

## Introduction

Expense & Budget Visualizer adalah aplikasi web sederhana berbasis HTML, CSS, dan Vanilla JavaScript yang memungkinkan pengguna mencatat transaksi pengeluaran, melihat daftar transaksi, memantau total saldo, dan memvisualisasikan pengeluaran berdasarkan kategori melalui pie chart. Semua data disimpan di browser menggunakan Local Storage API tanpa memerlukan server backend.

## Glossary

- **App**: Aplikasi Expense & Budget Visualizer secara keseluruhan
- **Transaction**: Satu catatan pengeluaran yang terdiri dari nama item, jumlah (amount), kategori, dan tanggal transaksi
- **InputForm**: Komponen formulir input untuk menambahkan transaksi baru
- **TransactionList**: Komponen daftar yang menampilkan seluruh transaksi yang tersimpan
- **BalanceDisplay**: Komponen yang menampilkan total saldo keseluruhan di bagian atas halaman
- **PieChart**: Komponen visualisasi berbentuk pie chart yang menampilkan distribusi pengeluaran per kategori
- **LocalStorage**: Browser Local Storage API yang digunakan untuk menyimpan data transaksi secara persisten di sisi klien
- **Category**: Klasifikasi transaksi; nilai yang valid adalah Food, Transport, dan Fun
- **ThemePreference**: Preferensi tampilan pengguna (light atau dark) yang disimpan di LocalStorage dengan kunci `"expense_theme"`

---

## Requirements

### Requirement 1: Input Transaksi

**User Story:** As a user, I want to fill in a form with item name, amount, and category, so that I can record a new expense transaction.

#### Acceptance Criteria

1. THE InputForm SHALL provide a text field for entering the item name.
2. THE InputForm SHALL provide a numeric field for entering the transaction amount.
3. THE InputForm SHALL provide a dropdown selector with exactly three options: Food, Transport, and Fun.
4. THE InputForm SHALL provide a date picker field for selecting the transaction date.
5. WHEN the InputForm is rendered, THE InputForm SHALL pre-populate the date picker field with the current local date.
6. WHEN the user submits the InputForm with all fields filled, THE App SHALL add the transaction to the TransactionList and persist it to LocalStorage.
7. IF the user submits the InputForm with one or more fields empty, THEN THE InputForm SHALL display a validation message and SHALL NOT add the transaction.
8. WHEN a transaction is successfully added, THE InputForm SHALL reset all fields to their default empty state.
9. WHEN the App renders user-supplied item name text to the DOM, THE App SHALL assign the item name value via the element's `textContent` property and SHALL NOT use `innerHTML` for user-supplied values.

---

### Requirement 2: Daftar Transaksi

**User Story:** As a user, I want to see a scrollable list of all my transactions, so that I can review what I have spent.

#### Acceptance Criteria

1. THE TransactionList SHALL display all stored transactions, each showing item name, amount formatted using `Intl.NumberFormat` based on the browser's current locale, category, and date.
2. WHILE the number of transactions exceeds the visible area, THE TransactionList SHALL be scrollable vertically.
3. THE TransactionList SHALL provide a delete button for each individual transaction entry.
4. WHEN the user clicks the delete button on a transaction, THE App SHALL remove that transaction from the TransactionList and from LocalStorage.

---

### Requirement 3: Total Saldo

**User Story:** As a user, I want to see my total balance displayed at the top of the page, so that I always know the current sum of all my expenses at a glance.

#### Acceptance Criteria

1. THE BalanceDisplay SHALL show the sum of all transaction amounts currently stored, formatted using `Intl.NumberFormat` based on the browser's current locale.
2. WHEN a new transaction is added, THE BalanceDisplay SHALL update to reflect the new total without requiring a page reload.
3. WHEN a transaction is deleted, THE BalanceDisplay SHALL update to reflect the new total without requiring a page reload.
4. WHEN no transactions exist, THE BalanceDisplay SHALL display a total of zero.

---

### Requirement 4: Visualisasi Pie Chart

**User Story:** As a user, I want to see a pie chart that breaks down my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE PieChart SHALL display spending distribution across all Category values (Food, Transport, Fun) based on the current transactions in LocalStorage.
2. WHEN a new transaction is added, THE PieChart SHALL update automatically to reflect the new distribution without requiring a page reload.
3. WHEN a transaction is deleted, THE PieChart SHALL update automatically to reflect the new distribution without requiring a page reload.
4. WHEN no transactions exist for a given Category, THE PieChart SHALL exclude that Category from the chart display.
5. WHEN no transactions exist at all, THE PieChart SHALL display an empty state.

---

### Requirement 5: Persistensi Data

**User Story:** As a user, I want my transaction data to be saved between browser sessions, so that I do not lose my records when I close and reopen the browser.

#### Acceptance Criteria

1. WHEN the App initializes, THE App SHALL read all previously stored transactions from LocalStorage and populate the TransactionList, BalanceDisplay, and PieChart accordingly.
2. WHEN a transaction is added or deleted, THE App SHALL immediately write the updated transaction list to LocalStorage.
3. IF LocalStorage is unavailable or read fails, THEN THE App SHALL display an error message and continue operating with an empty transaction list.

---

### Requirement 6: Kompatibilitas Browser

**User Story:** As a user, I want the app to work on any modern browser, so that I can use it regardless of which browser I prefer.

#### Acceptance Criteria

1. THE App SHALL function correctly on the current stable versions of Chrome, Firefox, Edge, and Safari.
2. THE App SHALL operate as a standalone web application loaded directly from the file system or a static web server.

---

### Requirement 7: Performa dan Responsivitas UI

**User Story:** As a user, I want the app to load quickly and respond immediately to my interactions, so that I have a smooth user experience.

#### Acceptance Criteria

1. WHEN the App is first loaded, THE App SHALL complete initial rendering within 3 seconds on a standard broadband connection.
2. WHEN the user adds or deletes a transaction, THE App SHALL update the TransactionList, BalanceDisplay, and PieChart within 300ms.

---

### Requirement 8: Struktur File dan Kode

**User Story:** As a developer, I want the project to have a clean, minimal file structure, so that the codebase is easy to maintain and understand.

#### Acceptance Criteria

1. THE App SHALL include exactly one CSS file located inside the `css/` directory.
2. THE App SHALL include exactly one JavaScript file located inside the `js/` directory.
3. THE App SHALL be structured using a single `index.html` entry point.

---

### Requirement 9: Edit Transaksi

**User Story:** As a user, I want to edit an existing transaction's name, amount, category, and date, so that I can correct mistakes without deleting and re-adding the record.

#### Acceptance Criteria

1. THE TransactionList SHALL provide an edit button for each individual transaction entry.
2. WHEN the user clicks the edit button on a transaction, THE InputForm SHALL populate all fields (item name, amount, category, date) with the values of that transaction and enter edit mode.
3. WHILE the InputForm is in edit mode, THE InputForm SHALL replace the "Add Transaction" submit button label with "Update Transaction".
4. WHEN the user submits the InputForm while in edit mode with all fields valid, THE App SHALL replace the existing transaction record with the updated values in the TransactionList and in LocalStorage.
5. IF the user submits the InputForm while in edit mode with one or more fields empty or invalid, THEN THE InputForm SHALL display a validation message and SHALL NOT update the transaction.
6. WHEN a transaction is successfully updated, THE InputForm SHALL exit edit mode, reset all fields to their default state, and restore the submit button label to "Add Transaction".
7. WHEN the App renders user-supplied item name text during an edit operation, THE App SHALL assign the value via `textContent` and SHALL NOT use `innerHTML` for user-supplied values.

---

### Requirement 10: Dark Mode

**User Story:** As a user, I want to toggle between a light and a dark color theme, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control (button or switch) visible in the header for switching between light mode and dark mode.
2. WHEN the user activates the dark mode toggle, THE App SHALL apply a dark color theme to all visible UI elements without requiring a page reload.
3. WHEN the user activates the light mode toggle, THE App SHALL apply the default light color theme to all visible UI elements without requiring a page reload.
4. WHEN the user changes the ThemePreference, THE App SHALL write the selected theme value ("light" or "dark") to LocalStorage under the key `"expense_theme"`.
5. WHEN the App initializes, THE App SHALL read the ThemePreference from LocalStorage and apply the stored theme before the first render; IF no stored ThemePreference exists, THEN THE App SHALL default to light mode.
