export interface RecipeSummary {
    id: string;
    title: string;
    thumb: string;
    category: string | null;
    isCustom: boolean;
}

export interface Reciepe extends RecipeSummary{
    area: string | null;
    tags?: string[];
    cookTime?: number| null;
    ingredients: {name: string; measure: string}[];
    instructions: string;
}

export interface Category{
    id: string;
    name: string;
    thumb: string;
    description?: string;
}