import type { RecipeSummary } from '$lib/types/recipe';

import { favoriteStore } from '$lib/store/favorites.svelte';
import { toastStore } from '$lib/store/toast.svelte';

function toggleFavorite(recipe: RecipeSummary): void {
    const wasFavorite = favoriteStore.isFavorite(recipe.id);

    favoriteStore.toggle(recipe);

    if (wasFavorite) {
        toastStore.info( `"${recipe.title}" removed from favorites.`);
    } else {
        toastStore.success(`"${recipe.title}" added to favorites.`);
    }
}

function removeFavorite(recipe: RecipeSummary): void {
    if (!favoriteStore.isFavorite(recipe.id)) {
        return;
    }

    favoriteStore.remove(recipe.id);

    toastStore.info(`"${recipe.title}" removed from favorites.`);
}

function isFavorite(id: string): boolean {
    return favoriteStore.isFavorite(id);
}

function clearAllFavorites(): void {
    if (favoriteStore.count === 0) {
        return;
    }

    favoriteStore.clearAll();

    toastStore.info('All favorites have been removed.');
}

export const favoriteActions = {
    get items() {
		return favoriteStore.items;
	},

	get count() {
		return favoriteStore.count;
	},
    isFavorite,
    removeFavorite,
    toggleFavorite,
    clearAllFavorites
};