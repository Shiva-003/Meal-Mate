import { browser } from '$app/environment';
import type { MealPlanEntry, MealSlot } from '$lib/types/mealPlan';
import type { RecipeSummary } from '$lib/types/recipe';

const STORAGE_KEY = 'meal-plan';

let entries = $state<MealPlanEntry[]>([]);

function loadInitialData() {
  if (!browser) {
      return;
  }

  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    entries = [];
    return;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      entries = [];
      return;
    }

    entries = parsed as MealPlanEntry[];
  } catch {
    entries = [];
  }
}

function persist() {
  if (!browser) {
    return;
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(entries)
  );
}

function list(): MealPlanEntry[] {
    return entries;
}

function getForDate(date: string): MealPlanEntry[] {
  return entries.filter(
    (entry) => entry.date === date
  );
}

function getForDateAndSlot(date: string, slot: MealSlot): MealPlanEntry | null {
  return (
    entries.find(
      (entry) =>
        entry.date === date &&
        entry.slot === slot
    ) ?? null
  );
}

function add(date: string, slot: MealSlot, recipe: RecipeSummary) {
  const existing = getForDateAndSlot(date, slot);

  if (existing) {
    entries = entries.map((entry) =>
      entry.id === existing.id
        ? {
            ...entry,
            recipe
          }
        : entry
    );
  } else {
    entries.push({
      id: crypto.randomUUID(),
      date,
      slot,
      recipe
    });
  }

  persist();
}

function remove(id: string) {
  entries = entries.filter(
    (entry) => entry.id !== id
  );

  persist();
}

function removeForDateAndSlot(date: string, slot: MealSlot) {
  entries = entries.filter(
    (entry) =>
      !(
        entry.date === date &&
        entry.slot === slot
      )
  );

  persist();
}

function clear() {
  entries = [];
  persist();
}

export const mealPlan = {
  get items() {
    return entries;
  },

  get count() {
    return entries.length;
  },

  loadInitialData,
  list,
  getForDate,
  getForDateAndSlot,
  add,
  remove,
  removeForDateAndSlot,
  clear
};
