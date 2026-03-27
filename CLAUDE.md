# CLAUDE.md

## Project Overview

AI-powered address cleanser and formatter built with React, TypeScript, and Vite. Uses Google Gemini API to parse unstructured address data into standardized postal formats. Optionally verifies UK addresses via the Ordnance Survey Places API.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 6 (dev server on port 3000)
- **AI:** Google Gemini 2.5 Flash (`@google/genai`)
- **Styling:** Tailwind CSS (loaded via CDN)
- **Dependencies loaded via CDN import map** in `index.html` (React, ReactDOM, Google GenAI)

## Repository Structure

```
address-cleanser/
├── App.tsx                  # Main application component (all UI logic)
├── index.tsx                # React entry point
├── index.html               # HTML template with CDN imports and Tailwind
├── types.ts                 # Shared TypeScript interfaces
├── metadata.json            # AI Studio app metadata
├── vite.config.ts           # Vite config (port, env vars, path aliases)
├── tsconfig.json            # TypeScript config (ES2022, react-jsx)
├── package.json             # Dependencies and scripts
└── services/
    ├── geminiService.ts     # Gemini API integration for address formatting
    └── osPlacesService.ts   # Ordnance Survey Places API for UK verification
```

## Commands

```bash
npm run dev       # Start dev server (port 3000, hot reload)
npm run build     # Production build
npm run preview   # Preview production build
```

## Environment Variables

Set in `.env.local`:

- **`GEMINI_API_KEY`** (required) — Google Gemini API key
- **`OS_PLACES_API_KEY`** (optional) — Ordnance Survey API key for UK address verification

These are exposed via `process.env` through Vite's `define` config in `vite.config.ts`.

## Architecture

### Data Flow

```
User Input → CSV Parser / Single Input → geminiService.formatAddress()
  → osPlacesService.verifyUkAddress() (UK only) → validateAddress() → UI / CSV Download
```

### Key Types (`types.ts`)

- `FormattedAddress` — Standardized address with street, city, state, postal code, country
- `AddressSuggestion` — Search result with display string and formatted address

### Services

- **`geminiService.ts`** — Calls Gemini with structured JSON output schema. Uses low temperature (0.1 for formatting, 0.0 for cleansing). Handles UK-specific logic (borough vs postal town). Has `formatAddress()` and `autoCleanseAddress()` functions.
- **`osPlacesService.ts`** — Optional UK verification via OS Places API. Gracefully returns empty results if API key is missing. Has `verifyUkAddress()` and `findUkAddressSuggestions()` functions.

### App.tsx Components

All UI components are defined in `App.tsx`:

- `AddressOutputCard` — Displays formatted address with UK verification badge
- `JsonDisplay` — Raw JSON response viewer
- `MultiSelectDropdown` — Column selector for CSV mode
- `SingleAddressMode` — Single address input/format interface
- `CsvBatchMode` — Bulk CSV processing with progress tracking
- `App` — Main container with mode switching (single vs batch)

### Key Helpers (in App.tsx)

- `parseCsv()` — CSV parser with configurable header row
- `generateCsvForDownload()` — Converts results to downloadable CSV
- `validateAddress()` — Address validation with warning generation
- `levenshteinDistance()` / `findBestHeaderMatch()` — Fuzzy matching for CSV header presets

## Coding Conventions

- **TypeScript throughout** — strong typing, interfaces over type aliases for objects
- **Functional components** with React Hooks (`useState`, `useCallback`, `useMemo`, `useRef`, `useEffect`)
- **Async/await** for all API calls with try-catch error handling
- **Tailwind utility classes** exclusively for styling (no CSS files or CSS-in-JS)
- **camelCase** for variables/functions, **PascalCase** for components/interfaces
- **Section comments** use `// --- SECTION NAME ---` format
- **No linter or formatter configured** — follow existing code style
- **No test framework configured** — no test files exist

## Important Notes

- The app is relatively monolithic — most UI logic lives in `App.tsx` (1200+ lines)
- Dependencies (React, ReactDOM, GenAI) are loaded via CDN import map in `index.html`, not bundled
- Tailwind is loaded via CDN script tag, not installed as a dependency
- The `@` path alias maps to the project root in both Vite and TypeScript configs
- UK address verification is optional and gracefully degrades when the OS Places API key is not set
- Presets for CSV column selections are persisted in `localStorage`
