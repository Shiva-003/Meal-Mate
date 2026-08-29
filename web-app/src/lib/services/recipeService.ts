import * as mealdb from "./providers/mealdb";
import type { Recipe, RecipeSummary, Category } from "$lib/types/recipe";


export function browseByCategory(category: string): Promise<RecipeSummary[]> {
  return mealdb.browseByCategory(category);
}
 
export function getRecipeById(id: string): Promise<Recipe | null> {
  return mealdb.getRecipeById(id);
}
 
export function listCategories(): Promise<Category[]> {
  return mealdb.listCategories();
}

export function searchRecipes(term: string) {
  return mealdb.searchByName(term);
}