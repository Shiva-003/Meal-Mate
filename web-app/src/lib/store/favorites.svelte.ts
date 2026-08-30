import { browser } from "$app/env";
import type { RecipeSummary } from "$lib/types/recipe";

const STORAGE_KEY = 'favorites';

let favorites = $state<RecipeSummary[]>([]);

function loadInitialData(){
    if(!browser){
        return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);

    if(!stored){
        favorites = [];
        return;
    }

    try{
        const parsed = JSON.parse(stored);
        favorites = Array.isArray(parsed) 
                    ? (parsed as RecipeSummary[])
                    : [];
    }
    catch{
        favorites = [];
    }
}

function persist(){
    if(!browser) return;

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(favorites)
    )
}

function isFavorite(id: string){
    return favorites.some(recipe => recipe.id === id)
}

function remove(id: string) { 
    favorites = favorites.filter( (recipe) => recipe.id !== id );
    persist(); 
}

function toggle(recipe: RecipeSummary){
    if(isFavorite(recipe.id)){
        favorites = favorites.filter(
            (item) => item.id !== recipe.id
        );
    } else{
        favorites.push(recipe);
    }

    persist();
}

function clearAll() {
    favorites = [];
    persist();
}

export const favoriteStore = {
    get items() {
        return favorites;
    },
    get count() {
        return favorites.length;
    },
    loadInitialData,
    isFavorite,
    toggle,
    remove,
    clearAll
}