import axios from "axios";
import type { Recipe, Category, RecipeSummary } from "$lib/types/recipe";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";


interface RawCategory{
    idCategory: string;
    strCategory: string;
    strCategoryThumb: string;
    strCategoryDescription: string;
}

export interface RawMeal {
    idMeal: string;

    strMeal: string;
    strMealAlternate: string | null;

    strCategory: string | null;
    strArea: string | null;
    strCountry: string | null;

    strInstructions: string | null;
    strMealThumb: string | null;
    strTags: string | null;

    strYoutube: string | null;
    strSource: string | null;
    strImageSource: string | null;
    strCreativeCommonsConfirmed: string | null;
    dateModified: string | null;

    strIngredient1: string | null;
    strIngredient2: string | null;
    strIngredient3: string | null;
    strIngredient4: string | null;
    strIngredient5: string | null;
    strIngredient6: string | null;
    strIngredient7: string | null;
    strIngredient8: string | null;
    strIngredient9: string | null;
    strIngredient10: string | null;
    strIngredient11: string | null;
    strIngredient12: string | null;
    strIngredient13: string | null;
    strIngredient14: string | null;
    strIngredient15: string | null;
    strIngredient16: string | null;
    strIngredient17: string | null;
    strIngredient18: string | null;
    strIngredient19: string | null;
    strIngredient20: string | null;

    strMeasure1: string | null;
    strMeasure2: string | null;
    strMeasure3: string | null;
    strMeasure4: string | null;
    strMeasure5: string | null;
    strMeasure6: string | null;
    strMeasure7: string | null;
    strMeasure8: string | null;
    strMeasure9: string | null;
    strMeasure10: string | null;
    strMeasure11: string | null;
    strMeasure12: string | null;
    strMeasure13: string | null;
    strMeasure14: string | null;
    strMeasure15: string | null;
    strMeasure16: string | null;
    strMeasure17: string | null;
    strMeasure18: string | null;
    strMeasure19: string | null;
    strMeasure20: string | null;
}

export interface RawMealResponse {
    meals: RawMeal[] | null;
}
export interface RawMealResponse {
    meals: RawMeal[] | null;
}

export async function listCategories(): Promise<Category[]>{
    try{
        const response = await axios.get<{ categories: RawCategory[] }>(
            `${BASE_URL}/categories.php`
        );

        const categories = response.data.categories

        if(categories){
            return categories.map((category) => ({
                id : category.idCategory,
                name: category.strCategory,
                thumb: category.strCategoryThumb,
                description: category.strCategoryDescription
            }));
        }

        return []
    }catch(error){
        console.error("Failed to get categories: ", error)
        return [];
    }
}


export async function browseByCategory(category: string): Promise<RecipeSummary[]>{
    try{
        const response = await axios.get(`${BASE_URL}/filter.php?c=${category}`)

        const meals = response.data.meals
        
        if(meals){
            return meals.map((meal: RawMeal) => ({
                id: meal.idMeal,
                title: meal.strMeal,
                thumb: meal.strMealThumb,
                country: meal.strCountry,
                area: meal.strArea,
                isCustom: false
            }))
        }

        return []
    }
    catch(error){
        console.error("Failed to get meals by category: ", error)
        return [];
    }
}

export async function getRecipeById(
    id: string
): Promise<Recipe | null> {
    try {
        const response = await axios.get<RawMealResponse>(
            `${BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`
        );

        const meal = response.data.meals?.[0];

        if (!meal) {
            return null;
        }

        return {
            id: meal.idMeal,
            title: meal.strMeal,
            thumb: meal.strMealThumb ?? '',
            category: meal.strCategory ?? null,
            isCustom: false,

            alternateTitle:
                meal.strMealAlternate ?? null,

            area: meal.strArea ?? null,
            country: meal.strCountry ?? null,

            tags: meal.strTags
                ? meal.strTags
                      .split(',')
                      .map((tag) => tag.trim())
                      .filter(Boolean)
                : [],

            cookTime: null,

            ingredients: extractIngredients(meal),

            instructions:
                meal.strInstructions ?? '',

            youtubeUrl:
                meal.strYoutube ?? null,

            sourceUrl:
                meal.strSource ?? null,

            imageSourceUrl:
                meal.strImageSource ?? null,

            creativeCommonsConfirmed:
                meal.strCreativeCommonsConfirmed ?? null,

            dateModified:
                meal.dateModified ?? null
        };
    } catch (error) {
        console.error(
            'Failed to get recipe by ID:',
            error
        );

        return null;
    }
}

function extractIngredients(
    meal: RawMeal
): { name: string; measure: string }[] {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const name = meal[
            `strIngredient${i}` as keyof RawMeal
        ];

        const measure = meal[
            `strMeasure${i}` as keyof RawMeal
        ];

        if (
            typeof name === 'string' &&
            name.trim()
        ) {
            ingredients.push({
                name: name.trim(),
                measure:
                    typeof measure === 'string'
                        ? measure.trim()
                        : '',
            });
        }
    }

    return ingredients;
}

export async function searchByName(term: string){
    try{
        const response = await axios.get(`${BASE_URL}/search.php?s=${encodeURIComponent(term)}`)

        const meals = response.data.meals
        
        if(meals){
            return meals.map((meal: RawMeal) => ({
                id: meal.idMeal,
                title: meal.strMeal,
                thumb: meal.strMealThumb,
                country: meal.strCountry,
                area: meal.strArea,
                category: meal.strCategory,
                isCustom: false
            }))
        }

        return []
    }
    catch(error){
        console.error("Failed to search meals: ", error)
        return [];
    }
}