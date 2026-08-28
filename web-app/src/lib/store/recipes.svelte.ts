import { browser } from "$app/env";
import type { Recipe } from "$lib/types/recipe";

const STORAGE_KEY = "custom-recipes";

let recipes = $state<Recipe[]>([]);

function loadInitialData(){
    if (!browser){
        return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);

    if(!stored){
        recipes = [];
        return;
    }

    try{
        const parsed: unknown = JSON.parse(stored)
        if(!Array.isArray(parsed)){
            recipes = [];
            return;
        }

        recipes = parsed as Recipe[];
    }catch{
        recipes = [];
    }
}

function persist() {
    if (!browser) {
        return;
    }

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(recipes)
    );
}

function list(): Recipe[] {
    return recipes;
}

function getById(id: string): Recipe | null {
    return recipes.find(
        (recipe) => recipe.id === id
    ) ?? null;
}

function save(recipe: Recipe) {
    const index = recipes.findIndex(
        (item) => item.id === recipe.id
    );

    if (index === -1) {
        recipes.push(recipe);
    } else {
        recipes[index] = recipe;
    }

    persist();
}

function remove(id: string) {
    recipes = recipes.filter(
        (recipe) => recipe.id !== id
    );

    persist();
}

export const customRecipes = {
    get items() {
        return recipes;
    },

    get count() {
        return recipes.length;
    },

    loadInitialData,
    list,
    getById,
    save,
    remove
}