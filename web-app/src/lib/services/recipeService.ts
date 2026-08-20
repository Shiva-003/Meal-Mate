import * as mealdb from "./providers/mealdb";
import type { Recipe, RecipeSummary, Category } from "$lib/types/recipe";


export function browseByCategory(category: string): Promise<RecipeSummary[]> {
  return mealdb.browseByCategory(category);
}
 
// Only this one returns the full Recipe - use it on the detail page.
// export function getRecipeById(id: string): Promise<Recipe | null> {
//   return mealdb.getById(id);
// }
 
export function listCategories(): Promise<Category[]> {
  return mealdb.listCategories();
}