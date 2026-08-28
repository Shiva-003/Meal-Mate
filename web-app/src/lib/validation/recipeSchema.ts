import {z} from "zod";

export const ingredientSchema = z.object({
    name: z.string().trim().min(1, "Ingredient name is required"),
    measure: z.string().trim().default('')
});

export const recipeFormSchema = z.object({
    title: z.string().trim().min(1, "Title is required")
            .max(120, "Title can not be more than 120 characters"),
    thumb: z.string().trim().default(''),
    youtubeUrl: z
        .string()
        .trim()
        .default('')
        .transform(value => value === '' ? null : value),
    category: z.string().trim().default('').transform(value => value === "" ? null : value),
    area: z.string().trim().default('').transform(value => value === "" ? null : value),
    cookTime: z.number().int('Cook time must be a whole number')
                .positive("Cook time must be greater than 0")
                .nullable(),
    tags: z.array(z.string().trim().min(1))
            .default([]),
    ingredients: z.array(ingredientSchema).min(1, "Add at least one ingredient"),
    instructions: z.string().trim().min(1, "Instructions are required")
});


export type RecipeFormValues = z.infer<typeof recipeFormSchema>;