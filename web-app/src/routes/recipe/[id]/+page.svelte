<script lang="ts">
    import { goto } from '$app/navigation';
    import type { PageData } from './$types';
    import { favoriteActions } from '$lib/utils/favoriteActions';
	import { onMount } from 'svelte';
    import { customRecipes } from '$lib/store/recipes.svelte';

    import RecipeForm from '$lib/components/RecipeForm.svelte';
    import { recipeModal } from '$lib/store/recipeModal.svelte';

    import type { Recipe } from '$lib/types/recipe';
    import type { RecipeFormValues } from '$lib/validation/recipeSchema';

    import { saveCustomRecipe, deleteCustomRecipe } from '$lib/utils/customRecipeActions';

    let { data }: { data: PageData } = $props();
    
    let customRecipesReady = $state(false);
    let recipeToDelete = $state<Recipe | null>(null);

    const recipe = $derived(
        data.recipe ?? (
            customRecipesReady
                ? customRecipes.getById(data.recipeId)
                : null
        )
    );
  
    const isFavorite = $derived( 
                            recipe 
                            ? favoriteActions.isFavorite(recipe.id) 
                            : false 
                        ); 
    
    const instructionParagraphs = $derived( 
                        recipe 
                        ? recipe.instructions
                            .split(/\r?\n/)
                            .map((line) => line.trim())
                            .filter( (line) => line && !/^[▢□☐]$/.test(line) ) 
                        : [] );
                                    
    function toggleFavorite() { 
        if (!recipe) 
            return; 
        
        favoriteActions.toggleFavorite({ 
            id: recipe.id, 
            title: recipe.title, 
            thumb: recipe.thumb, 
            category: recipe.category, 
            isCustom: recipe.isCustom }); 
        } 
        
    function openEditModal() { 
        if (!recipe?.isCustom) 
            return; 
        recipeModal.openForEdit(recipe); 
    } 
    
    function openDeleteModal() { 
        if (!recipe?.isCustom) 
            return; 
        
        recipeToDelete = recipe; 
    } 
    
    function closeDeleteModal() { 
        recipeToDelete = null; 
    } 
    
    function confirmDelete() { 
        if (!recipeToDelete) 
            return; 
        const id = recipeToDelete.id;
        const title = recipeToDelete.title;
        deleteCustomRecipe(id, title);
        recipeToDelete = null; 
        goto('/my-recipes'); 
    } 
    
    function handleRecipeSubmit(values: RecipeFormValues) {
        if (!recipe?.isCustom) return;

        saveCustomRecipe(values, recipe);
        recipeModal.close();
    }

    function goBack() {
        if (history.length > 1) {
            history.back();
        } else {
            window.location.href = '/discover';
        }
    }

     onMount(() => {
        customRecipesReady = true;
    });
</script>

<svelte:head>
    <title>
        {recipe ? `${recipe.title} | Meal Mate` : 'Recipe | Meal Mate'}
    </title>

    <meta
        name="description"
        content={
            recipe
                ? `View the ingredients and instructions for ${recipe.title}.`
                : 'View recipe details.'
        }
    />
</svelte:head>

{#if recipeModal.isOpen && recipeModal.editingRecipe}
    <rc-modal
        class="recipe-modal"
        open={recipeModal.isOpen}
        modalTitle="Edit recipe"
        onclose={() => recipeModal.close()}
    >
            <RecipeForm
                initial={recipeModal.editingRecipe}
                submitLabel="Save changes"
                onSubmit={handleRecipeSubmit}
            />
    </rc-modal>
{/if}

{#if recipeToDelete}
    <rc-modal
        open={true}
        modalTitle="Delete recipe?"
        onclose={closeDeleteModal}
    >
        <div class="delete-confirmation">
            <p>
                Are you sure you want to delete
                <strong>"{recipeToDelete.title}"</strong>?
            </p>

            <p class="warning">This action cannot be undone.</p>

            <div class="delete-actions">
                <button
                    type="button"
                    class="cancel-button"
                    onclick={closeDeleteModal}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    class="confirm-delete-button"
                    onclick={confirmDelete}
                >
                    Delete
                </button>
            </div>
        </div>
    </rc-modal>
{/if}


{#if recipe}
    <section class="detail">
        <button class="back-link" onclick={goBack}>
            ← Back
        </button>

        {#if recipe.thumb}
            <div class="hero">
                <img
                    src={recipe.thumb}
                    alt={recipe.title}
                />
            </div>
        {/if}

        <header class="recipe-header">
            <div>
                <p class="eyebrow">
                    {recipe.isCustom ? 'Your recipe' : 'Recipe'}
                </p>

                <h1>{recipe.title}</h1>

                {#if recipe.alternateTitle}
                    <p class="alternate-title">
                        {recipe.alternateTitle}
                    </p>
                {/if}

                <div class="badges">
                    {#if recipe.category}
                        <span class="badge">{recipe.category}</span>
                    {/if}

                    {#if recipe.area}
                        <span class="badge">{recipe.area}</span>
                    {/if}

                    {#if recipe.country}
                        <span class="badge">{recipe.country}</span>
                    {/if}

                    {#each recipe.tags as tag (tag)}
                        <span class="badge">{tag}</span>
                    {/each}
                </div>
            </div>

            <button
                class="favorite-button"
                class:active={isFavorite}
                type="button"
                onclick={toggleFavorite}
                aria-pressed={isFavorite}
                aria-label={
                    isFavorite
                        ? `Remove ${recipe.title} from favorites`
                        : `Add ${recipe.title} to favorites`
                }
            >
                <span
                    class="material-symbols-outlined"
                    aria-hidden="true"
                >
                    {isFavorite ? 'favorite' : 'favorite_border'}
                </span>
            </button>
        </header>

        {#if recipe.isCustom}
            <div class="owner-actions">
                <button
                    type="button"
                    onclick={openEditModal}
                >
                    <span
                        class="material-symbols-outlined"
                        aria-hidden="true"
                    >
                        edit
                    </span>
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick={openDeleteModal}
                >
                    <span
                        class="material-symbols-outlined"
                        aria-hidden="true"
                    >
                        delete
                    </span>
                </button>
            </div>
        {/if}

        <div class="recipe-meta">
            {#if recipe.category}
                <div>
                    <span>Category</span>
                    <strong>{recipe.category}</strong>
                </div>
            {/if}

            {#if recipe.area}
                <div>
                    <span>Area</span>
                    <strong>{recipe.area}</strong>
                </div>
            {/if}

            {#if recipe.country}
                <div>
                    <span>Country</span>
                    <strong>{recipe.country}</strong>
                </div>
            {/if}
        </div>

        <div class="content">
            <section aria-labelledby="ingredients-title">
                <p class="eyebrow">What you'll need</p>

                <h2 id="ingredients-title">
                    Ingredients
                </h2>

                {#if recipe.ingredients.length}
                    <ul class="ingredients">
                        {#each recipe.ingredients as ingredient, index (index)}
                            <li>
                                <span>
                                    {ingredient.measure}
                                </span>

                                <strong>
                                    {ingredient.name}
                                </strong>
                            </li>
                        {/each}
                    </ul>
                {:else}
                    <p class="empty">
                        No ingredients listed.
                    </p>
                {/if}
            </section>

            <section aria-labelledby="instructions-title">
                <p class="eyebrow">How to make it</p>

                <h2 id="instructions-title">
                    Instructions
                </h2>

                {#if instructionParagraphs.length}
                    <div class="instructions">
                        {#each instructionParagraphs as paragraph, index (index)}
                            <div class="instruction-step">
                                <span class="step-number">
                                    Step {index + 1}
                                </span>

                                <p>{paragraph}</p>
                            </div>
                        {/each}
                    </div>
                {:else}
                    <p class="empty">
                        No instructions listed.
                    </p>
                {/if}
            </section>
        </div>

        {#if recipe.youtubeUrl || recipe.sourceUrl}
            <section class="links-section">
                <p class="eyebrow">More from this recipe</p>

                <h2>Watch & explore</h2>

                <div class="resource-links">
                    {#if recipe.youtubeUrl}
                        <a
                            href={recipe.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="resource-link"
                        >
                            <span class="material-symbols-outlined">
                                play_circle
                            </span>

                            <span>
                                <strong>Watch on YouTube</strong>
                                <small>View the recipe video</small>
                            </span>
                        </a>
                    {/if}

                    {#if recipe.sourceUrl}
                        <a
                            href={recipe.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="resource-link"
                        >
                            <span class="material-symbols-outlined">
                                open_in_new
                            </span>

                            <span>
                                <strong>Original recipe</strong>
                                <small>Visit the source website</small>
                            </span>
                        </a>
                    {/if}
                </div>
            </section>
        {/if}

        {#if recipe.imageSourceUrl || recipe.dateModified}
            <section class="additional-info">
                <p class="eyebrow">Recipe details</p>

                <h2>Additional information</h2>

                <dl>
                    {#if recipe.imageSourceUrl}
                        <div>
                            <dt>Image source</dt>
                            <dd>
                                <a
                                    href={recipe.imageSourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View source
                                </a>
                            </dd>
                        </div>
                    {/if}

                    {#if recipe.dateModified}
                        <div>
                            <dt>Last updated</dt>
                            <dd>{recipe.dateModified}</dd>
                        </div>
                    {/if}
                </dl>
            </section>
        {/if}
    </section>
{:else}
    <section class="detail">
        <p>Loading recipe...</p>
    </section>
{/if}

<style>
    .recipe-modal::part(dialog){
        max-width: 750px;
    }

    .detail {
        width: 100%;
        max-width: 1040px;
        margin-inline: auto;
        padding-block: clamp(1.5rem, 4vw, 3rem);
    }

    .back-link {
        display: inline-block;
        margin-bottom: 1.25rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--muted-color);
        font: inherit;
        font-size: 0.875rem;
        text-decoration: none;
        cursor: pointer;
    }

    .back-link:hover {
        color: var(--title-color);
    }

    .hero {
        height: clamp(220px, 40vw, 420px);
        margin-bottom: 2rem;
        overflow: hidden;
        border-radius: 14px;
        background: #f1f2ef;
    }

    .hero img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .recipe-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .eyebrow {
        margin: 0 0 0.35rem;
        color: var(--accent);
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.12em;
    }

    h1,
    h2 {
        margin: 0;
        color: var(--title-color);
    }

    h1 {
        font-size: clamp(2rem, 5vw, 3.25rem);
        line-height: 1.05;
        letter-spacing: -0.04em;
    }

    h2 {
        font-size: 1.35rem;
        font-weight: 600;
    }

    .alternate-title {
        margin: 0.5rem 0 0;
        color: var(--muted-color);
        font-size: 0.9rem;
    }

    .badges {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-top: 1rem;
    }

    .badge {
        padding: 0.35rem 0.7rem;
        border: 1px solid #e1e1dc;
        border-radius: 999px;
        background: #f5f5f2;
        color: var(--muted-color);
        font-size: 0.75rem;
    }

    .favorite-button {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border: 1px solid #d7d7d3;
        border-radius: 50%;
        background: transparent;
        color: var(--muted-color);
        cursor: pointer;
    }

    .favorite-button.active {
        background: rgba(255, 255, 255, 0.92);
        color: var(--accent);
    }

    .favorite-button .material-symbols-outlined {
        font-size: 1.35rem;
        font-variation-settings:
            'FILL' 0,
            'wght' 500,
            'GRAD' 0,
            'opsz' 24;
    }

    .favorite-button.active .material-symbols-outlined {
        font-variation-settings:
            'FILL' 1,
            'wght' 500,
            'GRAD' 0,
            'opsz' 24;
    }

    .owner-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.5rem;
    }

    .owner-actions a,
    .owner-actions button {
        padding: 0.4rem 0.8rem;
        border: 1px solid #d7d7d3;
        border-radius: 8px;
        background: transparent;
        color: var(--title-color);
        font: inherit;
        font-size: 0.875rem;
        text-decoration: none;
        cursor: pointer;
        min-width: 100px;
    }

    .owner-actions a:hover,
    .owner-actions button:hover {
        border-color: var(--accent);
        background: #f5f5f3;
    }

    .recipe-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 1.5rem;
        margin-bottom: 2rem;
        padding-block: 1rem;
        border-block: 1px solid #e5e5e0;
    }

    .recipe-meta div {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    }

    .recipe-meta span {
        color: var(--muted-color);
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }

    .recipe-meta strong {
        color: var(--title-color);
        font-size: 0.875rem;
        font-weight: 500;
    }

    .content {
        display: grid;
        grid-template-columns:
            minmax(220px, 0.75fr)
            minmax(0, 1.5fr);
        gap: clamp(2rem, 6vw, 5rem);
    }

    .ingredients,
    .instructions {
        margin-top: 1rem;
    }

    .ingredients {
        padding: 0;
        list-style: none;
    }

    .ingredients li {
        display: grid;
        grid-template-columns: minmax(70px, auto) 1fr;
        gap: 0.75rem;
        padding-block: 0.7rem;
        border-bottom: 1px solid #ecece8;
        font-size: 0.9rem;
    }

    .ingredients li span {
        color: var(--muted-color);
    }

    .ingredients li strong {
        color: var(--title-color);
        font-weight: 500;
    }

    .instructions {
        color: var(--title-color);
        font-size: 0.95rem;
        line-height: 1.8;
    }

    .instruction-step {
        display: grid;
        grid-template-columns: 72px 1fr;
        gap: 1rem;
        padding-block: 0.9rem;
        border-bottom: 1px solid #ecece8;
    }

    .instruction-step:first-child {
        padding-top: 0;
    }

    .instruction-step:last-child {
        border-bottom: 0;
    }

    .step-number {
        color: var(--accent);
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }

    .instruction-step p {
        margin: 0;
    }

    .empty {
        margin-top: 1rem;
        color: var(--muted-color);
        font-size: 0.875rem;
    }

    .links-section,
    .additional-info {
        margin-top: 3rem;
        padding-top: 2rem;
        border-top: 1px solid #e5e5e0;
    }

    .resource-links {
        display: grid;
        grid-template-columns: repeat(
            auto-fit,
            minmax(260px, 1fr)
        );
        gap: 0.75rem;
        margin-top: 1rem;
    }

    .resource-link {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.9rem 1rem;
        border: 1px solid #e1e1dc;
        border-radius: 10px;
        color: var(--title-color);
        text-decoration: none;
    }

    .resource-link:hover {
        border-color: var(--accent);
        background: #f8f8f6;
    }

    .resource-link .material-symbols-outlined {
        flex-shrink: 0;
        color: var(--accent);
    }

    .resource-link span:last-child {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
    }

    .resource-link small {
        color: var(--muted-color);
        font-size: 0.75rem;
    }

    .additional-info dl {
        margin: 1rem 0 0;
    }

    .additional-info dl > div {
        display: grid;
        grid-template-columns: 130px 1fr;
        gap: 1rem;
        padding-block: 0.65rem;
        border-bottom: 1px solid #ecece8;
        font-size: 0.8rem;
    }

    .additional-info dt {
        color: var(--muted-color);
        font-weight: 600;
    }

    .additional-info dd {
        margin: 0;
        color: var(--title-color);
    }

    .additional-info a {
        color: var(--accent);
        text-decoration: none;
    }

    .additional-info a:hover {
        text-decoration: underline;
    }

    .delete-confirmation {
        padding: 0.5rem 0;
    }

    .delete-confirmation p {
        margin: 0;
        color: var(--title-color);
        line-height: 1.5;
    }

    .delete-confirmation strong {
        font-weight: 600;
    }

    .delete-confirmation .warning {
        margin-top: 0.5rem;
        color: var(--muted-color);
        font-size: 0.875rem;
    }

    .delete-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1.5rem;
    }

    .delete-actions button {
        padding: 0.65rem 1rem;
        border-radius: 8px;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
    }

    .cancel-button {
        border: 1px solid #d7d7d3;
        background: transparent;
        color: var(--title-color);
    }

    .confirm-delete-button {
        border: 1px solid #a33;
        background: #a33;
        color: white;
    }

    @media (max-width: 700px) {
        .content {
            grid-template-columns: 1fr;
            gap: 2.5rem;
        }

        .recipe-meta {
            gap: 1rem;
        }
    }

    @media (max-width: 480px) {
        .detail {
            padding-block: 1.25rem 2rem;
        }

        .hero {
            width: calc(100% + 2rem);
            margin-inline: -1rem;
            border-radius: 0;
        }

        h1 {
            font-size: 2rem;
        }

        .instruction-step {
            grid-template-columns: 1fr;
            gap: 0.35rem;
        }

        .additional-info dl > div {
            grid-template-columns: 1fr;
            gap: 0.25rem;
        }
    }
</style>