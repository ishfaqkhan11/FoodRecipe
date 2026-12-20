import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchRecipe } from "../api/axiosClient";
import { ErrorState } from "../components/ErrorState";
import { SkeletonGrid } from "../components/SkeletonGrid";
import { useFavorites } from "../context/FavoritesContext";
import type { Recipe } from "../types/recipe";

function parseQuantity(quantity: string): number {
  const mixedFraction = quantity.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedFraction) {
    return Number(mixedFraction[1]) + Number(mixedFraction[2]) / Number(mixedFraction[3]);
  }
  const fraction = quantity.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(quantity);
}

function scaleIngredient(ingredient: string, factor: number): string {
  return ingredient.replace(/\d+(?:\s+\d+\/\d+|\/\d+|\.\d+)?/g, (quantity) => {
    const scaled = parseQuantity(quantity) * factor;
    return String(Number(scaled.toFixed(2)));
  });
}

export function RecipeDetailPage() {
  const { id = "" } = useParams();
  const recipeId = Number(id);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [servingCount, setServingCount] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const controller = new AbortController();
    setRecipe(null);
    setError(null);
    if (!Number.isInteger(recipeId) || recipeId < 1) {
      setError("That recipe id is invalid.");
      return () => controller.abort();
    }

    void fetchRecipe(recipeId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setRecipe(result);
          setServingCount(result.servings);
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to load this recipe.");
        }
      });
    return () => controller.abort();
  }, [recipeId, retryKey]);

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryKey((current) => current + 1)}
      />
    );
  }
  if (!recipe) return <SkeletonGrid count={1} />;

  const servingFactor = servingCount / recipe.servings;
  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <Link
        to="/"
        className="inline-flex rounded-sm text-sm font-semibold text-emerald-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:text-emerald-300"
      >
        Back to recipes
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        <img
          src={recipe.image}
          alt={`Prepared ${recipe.name}`}
          loading="lazy"
          className="w-full rounded-2xl object-cover shadow-sm"
        />
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
            {recipe.cuisine}
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{recipe.name}</h1>
          <dl className="grid grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-200">
            <div>
              <dt className="font-semibold">Total time</dt>
              <dd>{recipe.prepTimeMinutes + recipe.cookTimeMinutes} minutes</dd>
            </div>
            <div>
              <dt className="font-semibold">Calories</dt>
              <dd>{recipe.caloriesPerServing} per serving</dd>
            </div>
            <div>
              <dt className="font-semibold">Difficulty</dt>
              <dd>{recipe.difficulty}</dd>
            </div>
            <div>
              <dt className="font-semibold">Rating</dt>
              <dd>★ {recipe.rating.toFixed(1)} ({recipe.reviewCount} reviews)</dd>
            </div>
          </dl>
          <button
            type="button"
            aria-pressed={isFavorite(recipe.id)}
            onClick={() => toggleFavorite(recipe)}
            className="rounded-lg border border-rose-300 px-4 py-2 font-semibold text-rose-700 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-slate-800"
          >
            {isFavorite(recipe.id) ? "Saved to favorites" : "Add to favorites"}
          </button>
        </div>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Ingredients</h2>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Servings
            <input
              type="number"
              min={1}
              max={100}
              value={servingCount}
              onChange={(event) => {
                const nextCount = Number(event.target.value);
                if (Number.isInteger(nextCount) && nextCount > 0) setServingCount(nextCount);
              }}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-slate-600 dark:bg-slate-800"
            />
          </label>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Recipe quantities scaled from {recipe.servings} servings.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-200">
          {recipe.ingredients.map((ingredient, index) => (
            <li key={`${ingredient}-${index}`}>{scaleIngredient(ingredient, servingFactor)}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Instructions</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6 text-slate-700 dark:text-slate-200">
          {recipe.instructions.map((instruction, index) => (
            <li key={`${instruction}-${index}`}>{instruction}</li>
          ))}
        </ol>
      </section>
    </article>
  );
}
