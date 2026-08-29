import type { RecipeSummary } from '$lib/types/recipe';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';

export type MealPlanEntry = {
    id: string;
    date: string;
    slot: MealSlot;
    recipe: RecipeSummary;
};
