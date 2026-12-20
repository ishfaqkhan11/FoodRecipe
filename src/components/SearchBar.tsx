interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  mealType: string;
  onMealTypeChange: (mealType: string) => void;
  tags: string[];
  selectedTag: string;
  onTagChange: (tag: string) => void;
  sortValue: string;
  onSortChange: (value: string) => void;
}

const fieldClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white";

export function SearchBar({
  query,
  onQueryChange,
  mealType,
  onMealTypeChange,
  tags,
  selectedTag,
  onTagChange,
  sortValue,
  onSortChange,
}: SearchBarProps) {
  return (
    <section aria-label="Recipe search and filters" className="space-y-4">
      <label htmlFor="recipe-query" className="sr-only">
        Search recipes
      </label>
      <input
        id="recipe-query"
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search recipes or ingredients"
        className={`${fieldClass} w-full px-3 py-3`}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Meal type
          <select
            value={mealType}
            onChange={(event) => onMealTypeChange(event.target.value)}
            className={`${fieldClass} mt-1 w-full`}
          >
            <option value="">All meal types</option>
            {["Appetizer", "Beverage", "Breakfast", "Dessert", "Dinner", "Lunch", "Side Dish", "Snack"].map(
              (type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ),
            )}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Sort recipes
          <select
            value={sortValue}
            onChange={(event) => onSortChange(event.target.value)}
            className={`${fieldClass} mt-1 w-full`}
          >
            <option value="name:asc">Name (A to Z)</option>
            <option value="rating:desc">Top rated</option>
            <option value="prepTimeMinutes:asc">Quickest prep</option>
          </select>
        </label>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Filter by tag</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!selectedTag}
            onClick={() => onTagChange("")}
            className={`rounded-full border px-3 py-1.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              !selectedTag
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            All tags
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={selectedTag === tag}
              onClick={() => onTagChange(selectedTag === tag ? "" : tag)}
              className={`rounded-full border px-3 py-1.5 text-sm capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                selectedTag === tag
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
