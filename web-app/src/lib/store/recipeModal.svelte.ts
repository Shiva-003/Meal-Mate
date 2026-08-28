import type { Recipe } from "$lib/types/recipe";

class RecipeModalState{
    isOpen = $state(false);

    editingRecipe = $state<Recipe | null>(null);

    openForCreate(){
        this.editingRecipe = null;
        this.isOpen = true;
    }

    openForEdit(recipe: Recipe){
        this.editingRecipe = recipe;
        this.isOpen = true;
    }

    close(){
        this.isOpen = false;
        this.editingRecipe = null;
    }
}

export const recipeModal = new RecipeModalState();