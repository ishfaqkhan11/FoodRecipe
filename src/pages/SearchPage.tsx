import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchRecipePage, fetchRecipeTags } from "../api/axiosClient";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { RecipeGrid } from "../components/RecipeGrid";
import { SearchBar } from "../components/SearchBar";
import { SkeletonGrid } from "../components/SkeletonGrid";
import { useDebounce } from "../hooks/useDebounce";
import type { Recipe } from "../types/recipe";

const PAGE_SIZE = 12;
const DEFAULT_SORT = "name:asc";
const SORT_VALUES = new Set(["name:asc", "rating:desc", "prepTimeMinutes:asc"]);

function matchesSelectedFilters(recipe: Recipe, tag: string, mealType: string): boolean {
  const normalizedTag = tag.toLowerCase();
  const normalizedMealType = mealType.toLowerCase();
  return (
    (!tag || recipe.tags.some((recipeTag) => recipeTag.toLowerCase() === normalizedTag)) &&
    (!mealType || recipe.mealType.some((type) => type.toLowerCase() === normalizedMealType))
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const debouncedQuery = useDebounce(query.trim(), 400);
  const mealType = searchParams.get("mealType") ?? "";
  const selectedTag = searchParams.get("tag") ?? "";
  const sortBy = searchParams.get("sortBy") ?? "name";
  const order = searchParams.get("order") === "desc" ? "desc" : "asc";
  const rawSortValue = `${sortBy}:${order}`;
  const sortValue = SORT_VALUES.has(rawSortValue) ? rawSortValue : DEFAULT_SORT;

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [total, setTotal] = useState(0);
  const [nextSkip, setNextSkip] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [tagsError, setTagsError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [tagsRetryKey, setTagsRetryKey] = useState(0);
  const loadMoreController = useRef<AbortController | null>(null);
  const normalizedQuery = debouncedQuery.length >= 2 ? debouncedQuery : "";
  const canLoadMore = nextSkip < total;

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(updates)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const updateSort = (value: string) => {
    const [nextSortBy, nextOrder] = value.split(":");
    updateParams({ sortBy: nextSortBy, order: nextOrder });
  };

  useEffect(() => {
    const controller = new AbortController();
    loadMoreController.current?.abort();
    loadMoreController.current = null;
    setLoadingMore(false);
    setLoadMoreError(null);
    setError(null);
    setRecipes([]);
    setTotal(0);
    setNextSkip(0);
    setLoading(true);

    void fetchRecipePage({
      query: normalizedQuery,
      tag: selectedTag,
      mealType,
      sortBy: sortValue.split(":")[0],
      order: sortValue.endsWith(":desc") ? "desc" : "asc",
      limit: PAGE_SIZE,
      skip: 0,
      signal: controller.signal,
    })
      .then((response) => {
        if (controller.signal.aborted) return;
        const filtered = response.recipes.filter((recipe) =>
          matchesSelectedFilters(recipe, selectedTag, mealType),
        );
        setRecipes(filtered);
        setTotal(response.total);
        setNextSkip(response.skip + response.recipes.length);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to load recipes.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [normalizedQuery, selectedTag, mealType, sortValue, retryKey]);

  useEffect(() => {
    const controller = new AbortController();
    setTagsError(null);
    void fetchRecipeTags(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setTags(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setTagsError(cause instanceof Error ? cause.message : "Unable to load recipe tags.");
        }
      });
    return () => controller.abort();
  }, [tagsRetryKey]);

  const handleLoadMore = useCallback(async () => {
    if (!canLoadMore || loadingMore) return;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const response = await fetchRecipePage({
        query: normalizedQuery,
        tag: selectedTag,
        mealType,
        sortBy: sortValue.split(":")[0],
        order: sortValue.endsWith(":desc") ? "desc" : "asc",
        limit: PAGE_SIZE,
        skip: nextSkip,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      const filtered = response.recipes.filter((recipe) =>
        matchesSelectedFilters(recipe, selectedTag, mealType),
      );
      setRecipes((current) => {
        const knownIds = new Set(current.map((recipe) => recipe.id));
        return [
          ...current,
          ...filtered.filter((recipe) => {
            if (knownIds.has(recipe.id)) return false;
            knownIds.add(recipe.id);
            return true;
          }),
        ];
      });
      setTotal(response.total);
      setNextSkip(response.skip + response.recipes.length);
    } catch (cause: unknown) {
      if (!controller.signal.aborted) {
        setLoadMoreError(cause instanceof Error ? cause.message : "Unable to load more recipes.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false);
        loadMoreController.current = null;
      }
    }
  }, [
    canLoadMore,
    loadingMore,
    mealType,
    nextSkip,
    normalizedQuery,
    selectedTag,
    sortValue,
  ]);

  const statusText = useMemo(() => {
    if (loading) return "Loading recipes";
    if (error) return error;
    if (recipes.length > 0) return `${recipes.length} recipes loaded`;
    if (canLoadMore) return "No matching recipes on this page. More recipes are available.";
    return "No recipes found";
  }, [canLoadMore, error, loading, recipes.length]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Discover delicious food, one recipe at a time
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Search recipes and explore fresh ideas for your next meal.
        </p>
      </div>
      <SearchBar
        query={query}
        onQueryChange={(value) => updateParams({ q: value.trim() ? value : "" })}
        mealType={mealType}
        onMealTypeChange={(value) => updateParams({ mealType: value })}
        tags={tags}
        selectedTag={selectedTag}
        onTagChange={(value) => updateParams({ tag: value })}
        sortValue={sortValue}
        onSortChange={updateSort}
      />
      {query.trim().length === 1 && (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Type at least 2 characters to search recipes.
        </p>
      )}
      {tagsError && (
        <ErrorState
          message={tagsError}
          onRetry={() => setTagsRetryKey((current) => current + 1)}
        />
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>
      {loading && <SkeletonGrid />}
      {!loading && error && (
        <ErrorState message={error} onRetry={() => setRetryKey((current) => current + 1)} />
      )}
      {!loading && !error && recipes.length === 0 && !canLoadMore && <EmptyState />}
      {!loading && !error && (recipes.length > 0 || canLoadMore) && (
        <section aria-label="Search results" className="space-y-6">
          {recipes.length > 0 ? (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
                {recipes.length} recipes loaded
              </p>
              <RecipeGrid recipes={recipes} />
            </>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No matches on this page. Load more to continue searching.
            </p>
          )}
          {loadMoreError && (
            <ErrorState message={loadMoreError} onRetry={() => void handleLoadMore()} />
          )}
          {canLoadMore && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => void handleLoadMore()}
                disabled={loadingMore}
                className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
