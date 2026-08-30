<script lang="ts">
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';

    import RecipeForm from '$lib/components/RecipeForm.svelte';
    import { customRecipes } from '$lib/store/recipes.svelte';
    import { favoriteActions } from '$lib/utils/favoriteActions';
    import { recipeModal } from '$lib/store/recipeModal.svelte';

    import type { Recipe } from '$lib/types/recipe';
    import type { RecipeFormValues } from '$lib/validation/recipeSchema';

    import { saveCustomRecipe, deleteCustomRecipe } from '$lib/utils/customRecipeActions';
    import { mealPlanActions } from '$lib/utils/mealPlanActions';

    let searchQuery = $state('');
    
    const PAGE_SIZE = 9;
    let visibleCount = $state(PAGE_SIZE);

    const recipes = $derived(customRecipes.list());

    const filteredRecipes = $derived(
        recipes.filter((recipe) =>
            recipe.title
                .toLowerCase()
                .includes(searchQuery.trim().toLowerCase())
        )
    );

    const visibleRecipes = $derived(
        filteredRecipes.slice(0, visibleCount)
    );

    const hasMore = $derived(
        visibleCount < filteredRecipes.length
    );

    const recipeCount = $derived(recipes.length);
    const filteredRecipeCount = $derived(filteredRecipes.length);

    let recipeToDelete = $state<Recipe | null>(null);

    function handleRecipeSubmit(values: RecipeFormValues) {
        saveCustomRecipe(
            values,
            recipeModal.editingRecipe ?? undefined
        );
        recipeModal.close();
    }

    function openCreateModal() {
        recipeModal.openForCreate();
    }

    function openEditModal(recipe: Recipe) {
        recipeModal.openForEdit(recipe);
    }

    function openDeleteModal(recipe: Recipe) {
        recipeToDelete = recipe;
    }

    function closeDeleteModal() {
        recipeToDelete = null;
    }

    function confirmDelete() {
        if (!recipeToDelete) return;

        deleteCustomRecipe(recipeToDelete.id, recipeToDelete.title);

        recipeToDelete = null;
    }

    function openRecipe(recipe: Recipe) {
        goto(resolve(`/recipe/${recipe.id}`));
    }

    function handleSearchInput(event: CustomEvent<string>) {
        searchQuery = event.detail;
        visibleCount = PAGE_SIZE;
    }

    function handleSearchClear() {
        searchQuery = '';
        visibleCount = PAGE_SIZE;
    }

    function loadMore() {
        visibleCount += PAGE_SIZE;
    }
</script>

<svelte:head>
    <title>My Recipes | Meal Mate</title>

    <meta
        name="description"
        content="Create, manage, and edit your own recipes."
    />
</svelte:head>

<!-- Create / Edit recipe modal -->
{#if recipeModal.isOpen}
    <rc-modal
        class="recipe-modal"
        open={true}
        modalTitle={
            recipeModal.editingRecipe
                ? 'Edit recipe'
                : 'Add a recipe'
        }
        onclose={() => recipeModal.close()}
    >
        <RecipeForm
            initial={recipeModal.editingRecipe ?? undefined}
            submitLabel={
                recipeModal.editingRecipe
                    ? 'Save changes'
                    : 'Create recipe'
            }
            onSubmit={handleRecipeSubmit}
        />
    </rc-modal>
{/if}

<!-- Delete confirmation modal -->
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

            <p class="warning">
                This action cannot be undone.
            </p>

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

<section
    class="my-recipes page-container"
    aria-labelledby="my-recipes-title"
>
    <header class="page-header page-header--split">
        <div>
            <p class="page-eyebrow">Your kitchen</p>

            <h1 class="page-title">
                My Recipes
            </h1>

            <p class="page-description">
                Create and manage your own recipes.
            </p>
        </div>

        <button
            type="button"
            class="primary-button add-button"
            onclick={openCreateModal}
        >
            <span
                class="material-symbols-outlined"
                aria-hidden="true"
            >
                add
            </span>

            Add recipe
        </button>
    </header>

    <div class="search-section">
        <search-bar
            placeholder="Search my recipes..."
            onvalueChange={handleSearchInput}
            onclear={handleSearchClear}
        ></search-bar>
    </div>

    {#if recipeCount === 0}
        <div class="state">
            <span
                class="material-symbols-outlined"
                aria-hidden="true"
            >
                restaurant
            </span>

            <h2>No recipes yet</h2>

            <p>
                Create your first recipe and it will
                appear here.
            </p>

            <button
                type="button"
                class="empty-action"
                onclick={openCreateModal}
            >
                Create a recipe
            </button>
        </div>
    {:else if filteredRecipes.length === 0}
        <div class="state">
            <span
                class="material-symbols-outlined"
                aria-hidden="true"
            >
                search_off
            </span>

            <h2>No recipes found</h2>

            <p>
                No recipes match
                "{searchQuery}".
            </p>
        </div>
    {:else}
        <div class="results-header">
            <h2>
                {searchQuery.trim()
                    ? `Search results for "${searchQuery.trim()}"`
                    : 'Your recipes'}
            </h2>

            <span>
                {searchQuery.trim()
                    ? `${filteredRecipeCount} of ${recipeCount}`
                    : `${recipeCount} ${recipeCount === 1 ? 'recipe' : 'recipes'}`}
            </span>
        </div>

        <div class="recipe-grid">
            {#each visibleRecipes as recipe (recipe.id)}
                <article class="recipe-item">
                    <recipe-card
                        recipeId={recipe.id}
                        cardTitle={recipe.title}
                        image={recipe.thumb}
                        area={recipe.area}
                        isFavorite={favoriteActions.isFavorite(recipe.id)}
                        onfavoriteToggle={() =>
                            favoriteActions.toggleFavorite(recipe)
                        }
                        oncardClick={() => openRecipe(recipe)}
                    >
                        <button
                            type="button"
                            class="planner-button"
                            onclick={() => mealPlanActions.picker.openForRecipe(recipe)}
                        >
                            <span class="material-symbols-outlined">
                                event
                            </span>

                            Add to planner
                        </button>


                        <div class="card-actions">
                            <button
                                type="button"
                                aria-label={`Edit ${recipe.title}`}
                                onclick={(event) => {
                                    event.stopPropagation();
                                    openEditModal(recipe);
                                }}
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
                                aria-label={`Delete ${recipe.title}`}
                                onclick={(event) => {
                                    event.stopPropagation();
                                    openDeleteModal(recipe);
                                }}
                            >
                                <span
                                    class="material-symbols-outlined"
                                    aria-hidden="true"
                                >
                                    delete
                                </span>
                            </button>
                        </div>
                    </recipe-card>
                </article>
            {/each}
        </div>

        {#if hasMore}
            <div class="load-more">
                <button type="button" onclick={loadMore}>
                    Load more
                </button>
            </div>
        {/if}
    {/if}
</section>


<style>
    .recipe-modal::part(dialog){
        max-width: 750px;
    }

    .add-button,
    .empty-action {
        display: inline-flex;
        align-items: center;
        justify-content: center;

        gap: 0.4rem;

        border: 1px solid var(--accent);
        border-radius: 8px;

        padding: 0.7rem 1rem;

        background: var(--accent);
        color: white;

        font: inherit;
        font-size: 0.875rem;
        font-weight: 600;

        cursor: pointer;
    }

    .add-button .material-symbols-outlined {
        font-size: 1.1rem;
    }

    .recipe-item {
        min-width: 0;
    }

    .card-actions {
        display: grid;

        grid-template-columns: 1fr 1fr;

        gap: 0.5rem;

        margin-top: 0.6rem;
    }

    .card-actions button {
        display: flex;
        align-items: center;
        justify-content: center;

        gap: 0.3rem;

        padding: 0.55rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;

        color: var(--title-color);

        font: inherit;
        font-size: 0.8rem;
        font-weight: 500;

        cursor: pointer;
    }

    .card-actions button:hover {
        border-color: var(--accent);
        background: #f5f5f3;
    }

    .card-actions .delete-button {
        color: #a33;
    }

    .card-actions .material-symbols-outlined {
        font-size: 1.35rem;
    }

    .state > .material-symbols-outlined {
        margin-bottom: 0.25rem;

        color: var(--accent);

        font-size: 2.5rem;
    }

    @media (max-width: 600px) {
        .page-header {
            align-items: flex-start;
            flex-direction: column;
        }

        .add-button {
            width: 100%;
        }
    }
</style>