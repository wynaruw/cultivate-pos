# Implementation Plan - Bilingual Grocery Management System

Build a professional, bilingual (Arabic/English) desktop-style application for a fruit and vegetable grocery store. Since this is a browser-based sandbox, we will use **IndexedDB** for local persistence instead of SQLite, while maintaining the same professional desktop UI/UX.

## Scope & Non-Goals
- **Scope**: Inventory management, POS interface, customer tracking, expense recording, reports/analytics, settings, and local data backup/restore.
- **Non-Goals**: Real-time cloud synchronization, multi-user remote auth (local admin password only), or direct hardware driver integration (printing will be via browser/electron standard print).

## Assumptions
- The application will run in a browser environment (Vite/React).
- RTL/LTR will be handled via Tailwind `dir` attributes and CSS logic.
- Persistence will be handled by `dexie` (IndexedDB wrapper) for a robust local database experience.

## Affected Areas
- **State Management**: React Context for language, theme, and authentication.
- **Database Layer**: IndexedDB (using Dexie.js) for structured local storage.
- **UI Components**: Sidebar navigation, modal-based CRUD, bilingual forms, and dashboard charts.
- **Features**: POS (cart logic), Inventory, Customers, Expenses, Reports.

## Technical Stack
- **Framework**: React + Vite
- **Styling**: Tailwind CSS + Lucide React (Icons)
- **Database**: Dexie.js (IndexedDB)
- **Charts**: Recharts
- **Bilingual**: Custom i18n hook or lightweight context-based translation.
- **Printing**: `react-to-print` for receipts.

---

## Phases

### Phase 1: Foundation & Database
- Initialize `Dexie.js` schema for products, categories, sales, customers, and expenses.
- Set up `LanguageContext` (Arabic default) and `ThemeContext`.
- Install necessary dependencies (`dexie`, `recharts`, `react-to-print`, `lucide-react`, `date-fns`).

### Phase 2: Core UI & Navigation
- Create the main layout with a collapsible sidebar.
- Implement RTL/LTR switching logic globally.
- Build the "Settings" page to configure store details (Name, Currency, Low Stock Threshold).

### Phase 3: Inventory & Customer Management
- Implement Products CRUD with category filtering and stock tracking.
- Implement Customers CRUD with purchase history viewing.
- Add "Low Stock" logic and alerts.

### Phase 4: POS (Point of Sale)
- Develop the fast sales interface: product search/autocomplete, cart management.
- Implement discount logic and payment method selection.
- Integrate receipt generation and printing.
- Ensure stock is automatically decremented on sale.

### Phase 5: Expenses & Reports
- Implement Expense logging.
- Build the Dashboard with summary cards (Sales, Profit, Expenses).
- Create Sales and Profit reports with date range filtering.
- Implement "Best Selling Products" bar chart.

### Phase 6: Polish & Security
- Add simple admin login/lock screen (local hashed password).
- Implement Data Backup/Restore (JSON export/import).
- Keyboard shortcuts (F2, Ctrl+N, Ctrl+P).
- Toast notifications and loading states.

---

## Execution Handoff

**Plan status:** ready

**Dispatch order:**
1. frontend_engineer — Setup database, context providers, and base layout.
2. frontend_engineer — Build CRUD modules (Inventory, Customers, Expenses).
3. frontend_engineer — Build POS system and Printing functionality.
4. frontend_engineer — Build Dashboard, Analytics, and Security features.
5. quick_fix_engineer — Final UI polish, RTL adjustments, and shortcut testing.

**Per-agent instructions:**

### 1. frontend_engineer
- **Phases:** 1, 2, 3
- **Scope:** 
    - Run `bun add dexie dexie-react-hooks lucide-react recharts react-to-print date-fns`.
    - Create `src/db/db.ts` using Dexie to define tables for `products`, `customers`, `sales`, `expenses`, and `settings`.
    - Create `LanguageContext` for Arabic/English toggle.
    - Build Sidebar and Layout.
    - Build CRUD for Products and Customers.
- **Files:** `src/db/db.ts`, `src/contexts/LanguageContext.tsx`, `src/components/Layout.tsx`, `src/pages/Products.tsx`, `src/pages/Customers.tsx`.
- **Acceptance criteria:** App opens in Arabic by default; DB tables are initialized; Products can be added/edited; Layout switches to LTR when English is selected.

### 2. frontend_engineer
- **Phases:** 4, 5
- **Scope:**
    - Build POS screen: Search products, Add to Cart, Checkout.
    - Build Receipt component and integrate `react-to-print`.
    - Build Expenses management.
    - Build Dashboard using `recharts` for sales trends.
- **Files:** `src/pages/POS.tsx`, `src/components/Receipt.tsx`, `src/pages/Expenses.tsx`, `src/pages/Dashboard.tsx`.
- **Acceptance criteria:** Sales correctly reduce stock; Profit is calculated accurately; Dashboard charts render correctly.

### 3. quick_fix_engineer
- **Phases:** 6
- **Scope:**
    - Implement local admin password protection (stored in localSettings).
    - Implement Backup/Restore buttons in Settings (JSON file download/upload).
    - Add global keyboard event listeners for shortcuts.
    - Review all Arabic translations and RTL spacing/alignment.
- **Files:** `src/pages/Settings.tsx`, `src/App.tsx`, `src/pages/Login.tsx`.
- **Acceptance criteria:** User can export/import data; Shortcuts work as expected; UI looks consistent in both languages.
