import type { MealSlot } from '$lib/types/mealPlan';
import type { RecipeSummary } from '$lib/types/recipe';

class MealPlanPickerState {
  isOpen = $state(false);
  date = $state<string | null>(null);
  slot = $state<MealSlot | null>(null);
  recipe = $state<RecipeSummary | null>(null);

  open(date: string, slot: MealSlot) {
    this.date = date;
    this.slot = slot;
    this.isOpen = true;
    this.recipe = null;
  }

  openForRecipe(recipe: RecipeSummary) {
    this.recipe = recipe;
    this.date = null;
    this.slot = null;
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
    this.date = null;
    this.slot = null;
    this.recipe = null;
  }
}

export const mealPlanPicker = new MealPlanPickerState();
