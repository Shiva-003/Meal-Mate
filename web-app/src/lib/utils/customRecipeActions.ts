import type { Recipe } from '$lib/types/recipe';
import type { RecipeFormValues } from '$lib/validation/recipeSchema';

import { customRecipes } from '$lib/store/recipes.svelte';
import { favoriteStore } from '$lib/store/favorites.svelte';

export function saveCustomRecipe(values: RecipeFormValues, existing?: Recipe): Recipe {
    const recipe: Recipe = existing
        ? {
              ...existing,
              ...values,
              isCustom: true
          }
        : {
              id: crypto.randomUUID(),
              isCustom: true,
              alternateTitle: null,
              country: null,
              youtubeUrl: null,
              sourceUrl: null,
              imageSourceUrl: null,
              creativeCommonsConfirmed: null,
              dateModified: null,
              ...values
          };

    customRecipes.save(recipe);

    return recipe;
}

export function deleteCustomRecipe(recipeId: string): void {
    customRecipes.remove(recipeId);

    // A deleted recipe should not remain in favorites.
    favoriteStore.remove(recipeId);
}

