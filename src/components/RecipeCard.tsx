import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext";
import type { Recipe } from "../types/recipe";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(recipe.id);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <Link
        to={`/recipe/${recipe.id}`}
        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <img
          src={recipe.image}
          alt={`Prepared ${recipe.name}`}
          loading="lazy"
          className="h-48 w-full object-cover"
        />
      </Link>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
            <Link
              to={`/recipe/${recipe.id}`}
              className="rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              {recipe.name}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {recipe.cuisine} · {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min · ★{" "}
            {recipe.rating.toFixed(1)}
          </p>
        </div>
        <button
          type="button"
          aria-label={favorite ? `Remove ${recipe.name} from favorites` : `Add ${recipe.name} to favorites`}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(recipe)}
          className="shrink-0 rounded-full p-2 text-xl leading-none text-rose-600 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:bg-slate-700"
        >
          {favorite ? "♥" : "♡"}
        </button>
      </div>
    </article>
  );
}
