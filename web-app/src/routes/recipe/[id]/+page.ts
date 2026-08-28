import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getRecipeById } from '$lib/services/recipeService';

export const load: PageLoad = async ({ params }) => {
  const recipe = await getRecipeById(params.id);

  console.log("yoo recipe", recipe)

  // if (!recipe) {
  //   throw error(404, 'Recipe not found');
  // }

  return { 
    recipe: recipe.id ? recipe : null,
    recipeId: params.id 
  };
  
};