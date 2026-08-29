import type { Recipe } from '$lib/types/recipe';
import type { RecipeFormValues } from '$lib/validation/recipeSchema';

import { customRecipes } from '$lib/store/recipes.svelte';
import { favoriteStore } from '$lib/store/favorites.svelte';
import { toastStore } from '$lib/store/toast.svelte';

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

    toastStore.success(
		existing
			? 'Recipe updated successfully.'
			: 'Recipe created successfully.'
	);

    return recipe;
}

export function deleteCustomRecipe(recipeId: string, recipeTitle: string): void {
    customRecipes.remove(recipeId);

    toastStore.success(
		`"${recipeTitle}" was deleted.`
	);

    // A deleted recipe should not remain in favorites.
    favoriteStore.remove(recipeId);
    
}

