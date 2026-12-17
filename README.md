# Holiday Inventory — Frontend (`holiday_inventory_fe`)

A TypeScript + Vite frontend for managing Holiday Inventory data (`items` and `themes`, designed as a pattern for `bins`, `categories`, `collections`, and `locations`), connected to the FastAPI backend (`holiday_inventory_be`) and verified via `qa-automation`.

---

## What This Repo Does

* Renders and filters **Items** (`index.html`) and **Themes** (`themes.html`) in the browser via page modules (`src/pages/itemsPage.ts` and `src/pages/themesPage.ts`).
* Sends typed `fetch` requests to `holiday_inventory_be` REST endpoints through API client modules (`src/api/apiItems.ts` and `src/api/apiThemes.ts`).
* Maintains TypeScript interfaces (`src/types/`), Vite environment declarations (`src/vite-env.d.ts`), and shared styling (`styles/styles.css`).
* Runs GitHub Actions CI workflows (`.github/workflows/`) that provision PostgreSQL, check out `holiday_inventory_be` and `qa-automation`, start Vite, and run Playwright E2E regression tests.

---

## Architecture

```mermaid
flowchart TB
    User["Browser / User"] -->|HTTP :5174| FE["holiday_inventory_fe<br/>(Vite + TypeScript)"]

    subgraph Frontend ["holiday_inventory_fe"]
        Pages["Page Modules<br/>src/pages/itemsPage.ts<br/>src/pages/themesPage.ts"]
        Clients["Typed API Clients<br/>src/api/apiItems.ts<br/>src/api/apiThemes.ts"]
        Pages --> Clients
    end

    FE --> Pages
    Clients -->|REST API :8001| BE["holiday_inventory_be<br/>(FastAPI)"]
    BE -->|SQL / psycopg| DB[("PostgreSQL<br/>holiday_inventory")]

    subgraph QA ["qa-automation"]
        PW["Playwright E2E Suite<br/>tests/holiday_inventory/e2e"]
    end

    PW -->|UI E2E Tests| FE
```

---

## Requirements & Prerequisites

* **Node.js & npm:** `Node.js v20+ LTS` and `npm`
* **Git:** Required on `PATH`
* **Dependencies (`package.json`):** Vite, TypeScript, and Playwright
* **Backend & Database:** A running `holiday_inventory_be` server connected to PostgreSQL

---

## Setup & Installation

```bash
# 1. Clone the repository
git clone [https://github.com/tgeving/holiday_inventory_fe.git](https://github.com/tgeving/holiday_inventory_fe.git)
cd holiday_inventory_fe

# 2. Install Node dependencies
npm install

# 3. (Optional) Install Playwright Chromium browser for local UI checks
npx playwright install chromium

# 4. Create .env pointing to the running FastAPI backend
cat <<'EOF' > .env
VITE_API_URL=http://localhost:8001
VITE_API_BASE_URL=http://localhost:8001
EOF
```

---

## Configuration

### Environment Variables (`.env`)

| Variable | Required? | Default / Example | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Yes | `http://localhost:8001` | Base URL for the `holiday_inventory_be` FastAPI backend. |
| `VITE_API_BASE_URL` | Yes | `http://localhost:8001` | Base URL alias used by API clients and CI workflows. |

---

## How to Run It

### Start the Vite Dev Server

```bash
npm run dev -- --host 0.0.0.0 --port 5174
```

* **Items UI:** `http://localhost:5174/`
* **Themes UI:** `http://localhost:5174/themes.html`

### GitHub Actions Workflows (`.github/workflows/`)

* **`run-e2e-tests.yml`:** Starts a PostgreSQL service container, checks out `holiday_inventory_be` (applies `db/db_table_creation.sql` and `db/db_data_insert.sql`, and starts FastAPI on port `8001`), starts Vite on port `5174`, and runs Playwright E2E regression tests from `qa-automation`.
* **`notify-qa.yml` / `trigger-qa-automation.yml`:** Coordinates QA automation notifications and triggers across repositories.

---

## Folder Structure

```text
holiday_inventory_fe/
├── .github/
│   └── workflows/
│       ├── notify-qa.yml
│       ├── run-e2e-tests.yml
│       └── trigger-qa-automation.yml
├── src/
│   ├── api/
│   │   ├── apiItems.ts       # Typed fetch client for items endpoints
│   │   └── apiThemes.ts      # Typed fetch client for themes endpoints
│   ├── pages/
│   │   ├── itemsPage.ts      # Items DOM rendering, filtering, status handling
│   │   └── themesPage.ts     # Themes DOM rendering, filtering, status handling
│   ├── types/                # TypeScript interfaces
│   └── vite-env.d.ts         # Vite client type declarations (import.meta.env)
├── styles/
│   └── styles.css            # Form, status banner, and table styling
├── .env
├── .gitignore
├── index.html                # Items entry page
├── package.json
├── package-lock.json
├── playwright.config.ts
├── README.md
├── requirements.txt
├── themes.html               # Themes entry page
├── tsconfig.json
└── vite.config.ts
```