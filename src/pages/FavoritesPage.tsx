import { Link } from "react-router-dom";
import { RecipeGrid } from "../components/RecipeGrid";
import { useFavorites } from "../context/FavoritesContext";

export function FavoritesPage() {
  const { favorites } = useFavorites();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Your favorites</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Saved in this browser using local storage.
        </p>
      </div>
      {favorites.length ? (
        <RecipeGrid recipes={favorites} />
      ) : (
        <p className="rounded-xl bg-slate-100 p-5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          You have not saved any recipes yet.{" "}
          <Link to="/" className="font-semibold text-emerald-800 underline dark:text-emerald-300">
            Find a recipe
          </Link>
          .
        </p>
      )}
    </div>
  );
}
