import type { MealSlot } from '$lib/types/mealPlan';
import type { RecipeSummary } from '$lib/types/recipe';

import { mealPlan } from '$lib/store/mealPlan.svelte';
import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';
import { toastStore } from '$lib/store/toast.svelte';

function formatSlot(slot: MealSlot): string {
	return slot.charAt(0).toUpperCase() + slot.slice(1);
}

// Meal plan reads

function getForDate(date: string) {
	return mealPlan.getForDate(date);
}

function getForDateAndSlot(
	date: string,
	slot: MealSlot
) {
	return mealPlan.getForDateAndSlot(date, slot);
}

// Meal plan mutations

function formatDate(date: string): string { 
    const parsedDate = new Date(`${date}T00:00:00`); 
    return parsedDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
    }); 
} 

function formatMealLocation( date: string, slot: MealSlot ): string { 
    return `${formatDate(date)} — ${formatSlot(slot)}`; 
} 

function addMeal( date: string, slot: MealSlot, recipe: RecipeSummary ): void { 
    const existingMeal = mealPlan.getForDateAndSlot( date, slot ); 
    mealPlan.add(date, slot, recipe); 
    const location = formatMealLocation(date, slot); 
    
    if (existingMeal) { 
        toastStore.success( `"${recipe.title}" replaced "${existingMeal.recipe.title}" for ${location}.` ); 
    } 
    else { 
        toastStore.success( `"${recipe.title}" added to your meal plan for ${location}.` ); 
    } 
} 

function removeMeal(id: string): void { 
    const meal = mealPlan.items.find( (entry) => entry.id === id ); 
    if (!meal) { 
        return; 
    } 
    
    mealPlan.remove(id); 
    
    const location = formatMealLocation( meal.date, meal.slot ); 
    
    toastStore.info( `"${meal.recipe.title}" removed from your meal plan for ${location}.` ); 

}

function removeMealForDateAndSlot( date: string, slot: MealSlot ): void {
    const meal = mealPlan.getForDateAndSlot( date, slot ); 
    
    if (!meal) { 
        return; 
    } 
    
    mealPlan.removeForDateAndSlot(date, slot);
    
    const location = formatMealLocation(date, slot); 
    toastStore.info( `"${meal.recipe.title}" removed from your meal plan for ${location}.` ); 
}

function clearMeals(): void {
	if (mealPlan.count === 0) {
		return;
	}

	mealPlan.clear();

	toastStore.info(
		'All meals were removed from your meal plan.'
	);
}

// Picker actions

function openForDateAndSlot(
	date: string,
	slot: MealSlot
): void {
	mealPlanPicker.open(date, slot);
}

function openForRecipe(
	recipe: RecipeSummary
): void {
	mealPlanPicker.openForRecipe(recipe);
}

function closePicker(): void {
	mealPlanPicker.close();
}

export const mealPlanActions = {
	// meal plan
	get items() {
		return mealPlan.items;
	},

	get count() {
		return mealPlan.count;
	},

	getForDate,
	getForDateAndSlot,

	addMeal,
	removeMeal,
	removeMealForDateAndSlot,
	clearMeals,

	// picker
	get picker() {
		return mealPlanPicker;
	},

	openForDateAndSlot,
	openForRecipe,
	closePicker
};
