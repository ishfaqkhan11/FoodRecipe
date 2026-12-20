import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { ErrorState } from "./components/ErrorState";
import { useFavorites } from "./context/FavoritesContext";
import { FavoritesPage } from "./pages/FavoritesPage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";
import { SearchPage } from "./pages/SearchPage";

interface ThemeState {
  enabled: boolean;
  error: string | null;
}

function readTheme(): ThemeState {
  try {
    return {
      enabled: window.localStorage.getItem("recipe-finder-dark-mode") === "true",
      error: null,
    };
  } catch {
    return {
      enabled: false,
      error: "Dark mode preference could not be read from local storage.",
    };
  }
}

export default function App() {
  const [theme, setTheme] = useState(readTheme);
  const { storageError: favoritesError } = useFavorites();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme.enabled);
    try {
      window.localStorage.setItem("recipe-finder-dark-mode", String(theme.enabled));
      setTheme((current) => (current.error ? { ...current, error: null } : current));
    } catch {
      setTheme((current) => ({
        ...current,
        error: "Dark mode preference could not be saved to local storage.",
      }));
    }
  }, [theme.enabled]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-900 dark:text-white">
      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6"
        >
          <Link to="/" className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
            Recipe Finder
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/favorites"
              className="rounded-sm font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              Favorites
            </Link>
            <button
              type="button"
              onClick={() => setTheme((current) => ({ ...current, enabled: !current.enabled }))}
              aria-pressed={theme.enabled}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-600 dark:hover:bg-slate-700"
            >
              {theme.enabled ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6">
        {favoritesError && <ErrorState message={favoritesError} />}
        {theme.error && <ErrorState message={theme.error} />}
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/recipe/:id" element={<RecipeDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Recipe data provided by DummyJSON.
      </footer>
    </div>
  );
}
