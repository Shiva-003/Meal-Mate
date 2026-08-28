<script lang="ts">
    import { recipeFormSchema, type RecipeFormValues } from "$lib/validation/recipeSchema";
    import type { Recipe } from "$lib/types/recipe";
    
    type Props = {
        initial?: Recipe;
        onSubmit: (values:RecipeFormValues) => void;
        submitLabel?: string;
    }

    let {initial, onSubmit, submitLabel="Save recipe"}:Props = $props();

    let title = $state('');
    let thumb = $state('');
    let youtubeUrl = $state('');
    let category = $state('');
    let area = $state('');
    let cookTimeInput = $state('');
    let tagsInput = $state('');
    let ingredients = $state<
        { name: string; measure: string }[]
    >([
        {
            name: '',
            measure: ''
        }
    ]);
    let instructions = $state('');
    let errors = $state<Record<string, string>>({});

    function initializeForm(recipe?: Recipe) {
        title = recipe?.title ?? '';
        thumb = recipe?.thumb ?? '';
        youtubeUrl = recipe?.youtubeUrl ?? '';
        category = recipe?.category ?? '';
        area = recipe?.area ?? '';

        cookTimeInput =
            recipe?.cookTime != null
                ? String(recipe.cookTime)
                : '';

        tagsInput =
            recipe?.tags?.join(', ') ?? '';

        ingredients =
            recipe?.ingredients?.length
                ? recipe.ingredients.map(
                    (ingredient) => ({
                        name: ingredient.name,
                        measure: ingredient.measure
                    })
                )
                : [
                    {
                        name: '',
                        measure: ''
                    }
                ];

        instructions =
            recipe?.instructions ?? '';

        errors = {};
    }

    $effect(() => {
        initializeForm(initial);
    });
    
    function addIngredientRow() {
        ingredients = [
            ...ingredients,
            {
                name: '',
                measure: ''
            }
        ];
    }

    function removeIngredientRow(index: number) {
        if (ingredients.length === 1) {
            return;
        }

        ingredients = ingredients.filter(
            (_, ingredientIndex) =>
                ingredientIndex !== index
        );
    }

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();

        const candidate = {
            title,
            thumb,
            youtubeUrl,
            category,
            area,
            cookTime:
                cookTimeInput.trim() === ''
                    ? null
                    : Number(cookTimeInput),
            tags: tagsInput
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean),
            ingredients,
            instructions
        };

        const result =
            recipeFormSchema.safeParse(candidate);

        if (!result.success) {
            const fieldErrors: Record<string,string> = {};

            for (const issue of result.error.issues) {
                const key = issue.path[0]?.toString() ??'form';

                if (!fieldErrors[key]) {
                    fieldErrors[key] = issue.message;
                }
            }

            errors = fieldErrors;
            return;
        }

        errors = {};

        onSubmit(result.data);
    }
</script>

<form
    class="recipe-form"
    onsubmit={handleSubmit}
    novalidate
>
    <div class="field">
        <label for="recipe-title">
            Title <span class="required">*</span>
        </label>

        <input
            id="recipe-title"
            type="text"
            bind:value={title}
            placeholder="e.g. Creamy Garlic Pasta"
        />

        {#if errors.title}
            <span class="error">
                {errors.title}
            </span>
        {/if}
    </div>

    <div class="field">
        <label for="recipe-image">Image URL</label>

        <input
            id="recipe-image"
            type="url"
            bind:value={thumb}
            placeholder="https://..."
        />
    </div>

    <div class="field">
        <label for="recipe-youtube">
            YouTube video URL
        </label>

        <input
            id="recipe-youtube"
            type="url"
            bind:value={youtubeUrl}
            placeholder="https://www.youtube.com/watch?v=..."
        />
    </div>

    <div class="row">
        <div class="field">
            <label for="recipe-category">Category</label>

            <input
                id="recipe-category"
                type="text"
                bind:value={category}
                placeholder="e.g. Dessert"
            />
        </div>

        <div class="field">
            <label for="recipe-area">Cuisine</label>

            <input
                id="recipe-area"
                type="text"
                bind:value={area}
                placeholder="e.g. Italian"
            />
        </div>

        <!-- <div class="field">
            <label for="recipe-cook-time">
                Cook time (min)
            </label>

            <input
                id="recipe-cook-time"
                type="number"
                min="1"
                step="1"
                bind:value={cookTimeInput}
                placeholder="30"
            />

            {#if errors.cookTime}
                <span class="error">
                    {errors.cookTime}
                </span>
            {/if}
        </div> -->
    </div>

    <!-- <div class="field">
        <label for="recipe-tags">
            Tags
        </label>

        <input
            id="recipe-tags"
            type="text"
            bind:value={tagsInput}
            placeholder="vegetarian, quick"
        />

        <small>
            Separate tags with commas.
        </small>
    </div> -->

    <fieldset class="ingredients-fieldset">
        <legend>
            Ingredients <span class="required">*</span>
        </legend>

        {#if errors.ingredients}
            <span class="error">
                {errors.ingredients}
            </span>
        {/if}

        <div class="ingredients">
            {#each ingredients as ingredient, index (index)}
                <div class="ingredient-row">
                    <input
                        type="text"
                        bind:value={ingredient.measure}
                        placeholder="Amount, e.g. 2 cups"
                        aria-label="Ingredient measure"
                    />

                    <input
                        type="text"
                        bind:value={ingredient.name}
                        placeholder="Ingredient name"
                        aria-label="Ingredient name"
                    />

                    <button
                        type="button"
                        class="remove-button"
                        onclick={() => removeIngredientRow(index)}
                        disabled={ingredients.length === 1}
                        aria-label="Remove ingredient"
                    >
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
            {/each}
        </div>

        <button
            type="button"
            class="add-row"
            onclick={addIngredientRow}
        >
            + Add ingredient
        </button>
    </fieldset>

    <div class="field">
        <label for="recipe-instructions">
            Instructions <span class="required">*</span>
        </label>

        <textarea
            id="recipe-instructions"
            rows="8"
            bind:value={instructions}
            placeholder="Describe how to prepare the recipe..."
        ></textarea>

        {#if errors.instructions}
            <span class="error">
                {errors.instructions}
            </span>
        {/if}
    </div>

    <div class="form-actions">
        <button type="submit" class="submit">{submitLabel}</button>
    </div>
</form>

<style>
    .recipe-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .field {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
    }

    label,
    legend {
        color: var(--title-color);
        font-size: 0.875rem;
        font-weight: 600;
    }
    
    .required {
        color: #d32f2f;
        margin-left: 2px;
    }

    input,
    textarea {
        box-sizing: border-box;
        width: 100%;

        padding: 0.7rem 0.8rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: #fff;
        color: var(--title-color);

        font: inherit;
        font-size: 0.875rem;
    }

    input:focus,
    textarea:focus {
        outline: none;
        border-color: var(--accent);
    }

    textarea {
        min-height: 160px;
        resize: vertical;
    }

    small {
        color: var(--muted-color);
        font-size: 0.75rem;
    }

    .error {
        color: #c0344a;
        font-size: 0.75rem;
    }

    .row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.75rem;
    }

    fieldset {
        margin: 0;
        padding: 1rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;
    }

    legend {
        padding-inline: 0.35rem;
    }

    .ingredients-fieldset{
        max-height: 170px;
        overflow-y: auto;
    }

    .ingredients {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .ingredient-row {
        display: grid;
        grid-template-columns:
            minmax(90px, 0.45fr)
            minmax(0, 1fr)
            36px;

        gap: 0.5rem;
    }

    .remove-button {
        display: grid;
        place-items: center;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--muted-color);

        cursor: pointer;
    }

    .remove-button:hover:not(:disabled) {
        border-color: #c0344a;
        color: #c0344a;
    }

    .remove-button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .remove-button
        .material-symbols-outlined {
        font-size: 1rem;
    }

    .add-row {
        margin-top: 0.75rem;

        padding: 0.5rem 0.75rem;

        border: 1px dashed #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--accent);

        font: inherit;
        font-size: 0.8rem;

        cursor: pointer;
    }

    .add-row:hover {
        background: #f5f5f3;
    }

    .form-actions {
        display: flex;
        justify-content: flex-end;

        padding-top: 1rem;

        border-top: 1px solid #e5e5e0;
    }

    .submit {
        padding: 0.7rem 1.25rem;

        border: 1px solid var(--accent);
        border-radius: 8px;

        background: var(--accent);
        color: #fff;

        font: inherit;
        font-size: 0.875rem;
        font-weight: 600;

        cursor: pointer;
    }

    .submit:hover {
        opacity: 0.92;
    }

    @media (max-width: 700px) {
        .row {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 500px) {
        .ingredient-row {
            grid-template-columns: 1fr 1fr 36px;
        }
    }
</style>