import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import type { Recipe } from "../types/recipe";

const STORAGE_KEY = "recipe-finder-favorites";

interface FavoritesState {
  recipes: Recipe[];
  storageError: string | null;
}

type FavoritesAction =
  | { type: "toggle"; recipe: Recipe }
  | { type: "storage-error"; message: string }
  | { type: "storage-saved" };

interface FavoritesContextValue {
  favorites: Recipe[];
  storageError: string | null;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (recipe: Recipe) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string" &&
    "image" in value &&
    typeof value.image === "string" &&
    "ingredients" in value &&
    Array.isArray(value.ingredients) &&
    value.ingredients.every((ingredient) => typeof ingredient === "string") &&
    "instructions" in value &&
    Array.isArray(value.instructions) &&
    value.instructions.every((instruction) => typeof instruction === "string") &&
    "tags" in value &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string") &&
    "mealType" in value &&
    Array.isArray(value.mealType) &&
    value.mealType.every((type) => typeof type === "string") &&
    "prepTimeMinutes" in value &&
    typeof value.prepTimeMinutes === "number" &&
    "cookTimeMinutes" in value &&
    typeof value.cookTimeMinutes === "number" &&
    "servings" in value &&
    typeof value.servings === "number" &&
    "difficulty" in value &&
    typeof value.difficulty === "string" &&
    "cuisine" in value &&
    typeof value.cuisine === "string" &&
    "caloriesPerServing" in value &&
    typeof value.caloriesPerServing === "number" &&
    "userId" in value &&
    typeof value.userId === "number" &&
    "rating" in value &&
    typeof value.rating === "number" &&
    "reviewCount" in value &&
    typeof value.reviewCount === "number"
  );
}

function readFavorites(): FavoritesState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return {
      recipes: Array.isArray(parsed) ? parsed.filter(isRecipe) : [],
      storageError: null,
    };
  } catch {
    return {
      recipes: [],
      storageError: "Favorites could not be read from local storage in this browser.",
    };
  }
}

function favoritesReducer(state: FavoritesState, action: FavoritesAction): FavoritesState {
  switch (action.type) {
    case "toggle": {
      const exists = state.recipes.some((recipe) => recipe.id === action.recipe.id);
      return {
        ...state,
        recipes: exists
          ? state.recipes.filter((recipe) => recipe.id !== action.recipe.id)
          : [...state.recipes, action.recipe],
      };
    }
    case "storage-error":
      return { ...state, storageError: action.message };
    case "storage-saved":
      return { ...state, storageError: null };
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(favoritesReducer, undefined, readFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.recipes));
      dispatch({ type: "storage-saved" });
    } catch {
      dispatch({
        type: "storage-error",
        message: "Favorites could not be saved. Check your browser's local storage settings.",
      });
    }
  }, [state.recipes]);

  const value: FavoritesContextValue = {
    favorites: state.recipes,
    storageError: state.storageError,
    isFavorite: (id) => state.recipes.some((recipe) => recipe.id === id),
    toggleFavorite: (recipe) => dispatch({ type: "toggle", recipe }),
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used inside FavoritesProvider.");
  }
  return context;
}
