<script lang="ts">
    import { goto } from '$app/navigation';

    import RecipeForm from '$lib/components/RecipeForm.svelte';
    import { customRecipes } from '$lib/store/recipes.svelte';
    import { favoriteActions } from '$lib/utils/favoriteActions';
    import { recipeModal } from '$lib/store/recipeModal.svelte';

    import type { Recipe } from '$lib/types/recipe';
    import type { RecipeFormValues } from '$lib/validation/recipeSchema';

    import { saveCustomRecipe, deleteCustomRecipe } from '$lib/utils/customRecipeActions';

    let searchQuery = $state('');

    const recipes = $derived(customRecipes.list());

    const filteredRecipes = $derived(
        recipes.filter((recipe) =>
            recipe.title
                .toLowerCase()
                .includes(searchQuery.trim().toLowerCase())
        )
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
        goto(`/recipe/${recipe.id}`);
    }

    function handleSearchInput(event: CustomEvent<string>) {
        searchQuery = event.detail;
    }

    function handleSearchClear() {
        searchQuery = '';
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
    class="my-recipes"
    aria-labelledby="my-recipes-title"
>
    <header class="page-header">
        <div>
            <p class="eyebrow">Your kitchen</p>

            <h1 id="my-recipes-title">
                My Recipes
            </h1>

            <p class="description">
                Create and manage your own recipes.
            </p>
        </div>

        <button
            type="button"
            class="add-button"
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
        <div class="empty-state">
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
        <div class="empty-state">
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

        <div class="grid">
            {#each filteredRecipes as recipe (recipe.id)}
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
    {/if}
</section>


<style>
    .recipe-modal::part(dialog){
        max-width: 750px;
    }

    .my-recipes {
        width: 100%;
        max-width: 1040px;
        margin-inline: auto;
        padding-block: clamp(1.5rem, 4vw, 3rem);
    }

    .page-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;

        gap: 1.5rem;

        margin-bottom: 2rem;
    }

    .eyebrow {
        margin: 0 0 0.35rem;

        color: var(--accent);

        font-size: 0.8rem;
        font-weight: 700;

        text-transform: uppercase;
        letter-spacing: 0.12em;
    }

    h1 {
        margin: 0;

        color: var(--title-color);

        font-size: clamp(
            2rem,
            5vw,
            3.25rem
        );

        line-height: 1.05;
        letter-spacing: -0.04em;
    }

    .description {
        margin: 0.75rem 0 0;

        color: var(--muted-color);

        font-size: 1rem;
        line-height: 1.6;
    }

    .search-section {
        margin-bottom: 2rem;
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

    .results-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;

        gap: 1rem;

        margin-bottom: 1rem;
    }

    .results-header h2 {
        margin: 0;

        color: var(--title-color);

        font-size: 1.25rem;
        font-weight: 600;
    }

    .results-header span {
        color: var(--muted-color);
        font-size: 0.875rem;
    }

    .grid {
		display: grid;
		grid-template-columns: repeat(
			auto-fill,
			minmax(min(100%, 280px), 1fr)
		);
		gap: clamp(1rem, 2vw, 1.5rem);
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

    .empty-state {
        min-height: 300px;

        display: flex;
        flex-direction: column;

        align-items: center;
        justify-content: center;

        gap: 0.5rem;

        text-align: center;

        color: var(--muted-color);
    }

    .empty-state > .material-symbols-outlined {
        margin-bottom: 0.25rem;

        color: var(--accent);

        font-size: 2.5rem;
    }

    .empty-state h2 {
        margin: 0;

        color: var(--title-color);

        font-size: 1.25rem;
    }

    .empty-state p {
        margin: 0 0 0.75rem;

        font-size: 0.875rem;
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

    @media (max-width: 600px) {
        .page-header {
            align-items: flex-start;
            flex-direction: column;
        }

        .add-button {
            width: 100%;
        }

        .grid {
            grid-template-columns:
                repeat(2, minmax(0, 1fr));

            gap: 0.75rem;
        }
    }

    @media (max-width: 400px) {
        .grid {
            grid-template-columns: 1fr;
        }
    }
</style>