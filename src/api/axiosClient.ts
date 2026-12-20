import axios, { AxiosError } from "axios";
import type { Recipe, RecipeResponse } from "../types/recipe";

export const axiosClient = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 10_000,
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const axiosError: AxiosError = error;
    if (axios.isCancel(axiosError)) {
      return Promise.reject(axiosError);
    }

    if (axiosError.response?.status === 404) {
      return Promise.reject(new Error("That recipe could not be found."));
    }
    if (axiosError.response && axiosError.response.status >= 500) {
      return Promise.reject(new Error("The recipe service is temporarily unavailable. Please try again."));
    }
    if (axiosError.code === "ECONNABORTED" || axiosError.code === "ETIMEDOUT") {
      return Promise.reject(new Error("The recipe request timed out. Please try again."));
    }
    if (!axiosError.response && axiosError.request) {
      return Promise.reject(new Error("Unable to reach the recipe service. Check your connection."));
    }
    return Promise.reject(new Error("Unable to load recipes. Please try again."));
  },
);

export interface RecipeQuery {
  query: string;
  tag: string;
  mealType: string;
  sortBy: string;
  order: "asc" | "desc";
  limit: number;
  skip: number;
  signal: AbortSignal;
}

export async function fetchRecipePage(query: RecipeQuery): Promise<RecipeResponse> {
  const { query: search, tag, mealType, sortBy, order, limit, skip, signal } = query;
  let endpoint = "/recipes";
  if (search.length >= 2) {
    endpoint = "/recipes/search";
  } else if (tag) {
    endpoint = `/recipes/tag/${encodeURIComponent(tag)}`;
  } else if (mealType) {
    endpoint = `/recipes/meal-type/${encodeURIComponent(mealType)}`;
  }

  const response = await axiosClient.get<RecipeResponse>(endpoint, {
    params: {
      ...(search.length >= 2 ? { q: search } : {}),
      limit,
      skip,
      sortBy,
      order,
    },
    signal,
  });
  return response.data;
}

export async function fetchRecipe(id: number, signal: AbortSignal): Promise<Recipe> {
  const response = await axiosClient.get<Recipe>(`/recipes/${id}`, { signal });
  return response.data;
}

export async function fetchRecipeTags(signal: AbortSignal): Promise<string[]> {
  const response = await axiosClient.get<string[]>("/recipes/tags", { signal });
  return response.data;
}
