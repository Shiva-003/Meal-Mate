export interface RecipeSummary {
    id: string;
    title: string;
    thumb: string;
    category: string | null;
    country: string | null;
    area: string | null;
    isCustom: boolean;
}

export interface Recipe extends RecipeSummary {
    alternateTitle: string | null;
    tags: string[];
    cookTime: number | null;

    ingredients: {
        name: string;
        measure: string;
    }[];

    instructions: string;

    youtubeUrl: string | null;
    sourceUrl: string | null;
    imageSourceUrl: string | null;
    creativeCommonsConfirmed: string | null;
    dateModified: string | null;
}

export interface Category{
    id: string;
    name: string;
    thumb: string;
    description?: string;
}