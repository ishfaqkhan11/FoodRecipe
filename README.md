# Recipe Finder

A frontend-only recipe app built with React, Vite, TypeScript, Tailwind CSS, Axios, and React Router. Recipe data comes from the DummyJSON Recipes API. No API key, backend, or database is required.

## Setup

1. Install Node.js 18 or newer.
2. Install dependencies:

   ```sh
   npm install
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Create a production build with `npm run build`.

## Tech stack

React 18 · TypeScript · Vite 6 · Tailwind CSS 3 · React Router 7 · Axios

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```
src/
  api/         Axios client for DummyJSON
  components/  Reusable UI (cards, grid, search, states)
  context/     Favorites context (useReducer + localStorage)
  hooks/       Custom hooks (useDebounce)
  pages/       Search, recipe detail, and favorites pages
  types/       Shared TypeScript types
```

## Features

- Browse recipes immediately, or search with a 400 ms debounce and a 2-character minimum.
- Filter by meal type and recipe tags, and sort by name, rating, or preparation time.
- Responsive recipe cards, skeleton loading, friendly errors, empty states, and paginated results.
- Recipe details with ingredients, numbered instructions, time, servings, calories, difficulty, and cuisine.
- Serving-count control that scales numeric ingredient quantities.
- Favorites managed with React Context and `useReducer`, persisted in browser local storage.
- Dark mode persisted in local storage, accessible image alt text, keyboard focus styles, and abortable requests.

## Decisions I made

- Kept recipe requests in the browser through a shared Axios client, using DummyJSON's pagination and filter endpoints.
- Search takes precedence over tag and meal-type endpoints; any additional selected filters are applied to each returned page in the browser.
- Search, meal type, tag, and sort preferences live in URL search parameters so a selected view can be refreshed or shared.
- Pagination advances using the API's `skip` and `limit`; appended cards are deduplicated by numeric recipe ID.
- Stored favorites and the dark-mode preference in local storage, with storage access guarded by `try/catch`.
