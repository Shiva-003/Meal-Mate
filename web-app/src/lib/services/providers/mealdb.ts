import axios from "axios";
import type { Category, RecipeSummary } from "$lib/types/recipe";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";


interface RawCategory{
    idCategory: string;
    strCategory: string;
    strCategoryThumb: string;
    strCategoryDescription: string;
}

interface RawMeal{
    idMeal: string;
    strMeal: string;
    strMealThumb: string;
    strArea: string;
    strCountry: string;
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