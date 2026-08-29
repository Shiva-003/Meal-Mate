import type { MealSlot } from '$lib/types/mealPlan';

class MealPlanPickerState {
  isOpen = $state(false);
  date = $state<string | null>(null);
  slot = $state<MealSlot>('lunch');

  open(date: string, slot: MealSlot = 'lunch') {
      this.date = date;
      this.slot = slot;
      this.isOpen = true;
  }

  close() {
    this.isOpen = false;
    this.date = null;
    this.slot = 'lunch';
  }
}

export const mealPlanPicker = new MealPlanPickerState();
