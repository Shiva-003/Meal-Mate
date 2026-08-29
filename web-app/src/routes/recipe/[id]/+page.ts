import type { PageLoad } from './$types';
import { getRecipeById } from '$lib/services/recipeService';

export const load: PageLoad = async ({ params }) => {
  const recipe = await getRecipeById(params.id);

  return { 
    recipe: recipe.id ? recipe : null,
    recipeId: params.id 
  };
  
};