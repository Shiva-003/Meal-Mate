<script lang="ts">
    import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';
    import { mealPlan } from '$lib/store/mealPlan.svelte';
    import { favoriteStore } from '$lib/store/favorites.svelte';
    import { customRecipes } from '$lib/store/recipes.svelte';

    import type { RecipeSummary } from '$lib/types/recipe';
	import { SvelteMap } from 'svelte/reactivity';
	import { searchRecipes } from '$lib/services/recipeService';

    const DEBOUNCE_MS = 300;

    let searchQuery = $state('');

    let searchResults = $state<RecipeSummary[]>([]);
    let isSearching = $state(false);
    let searchError = $state('');

    const localRecipes = $derived.by(() => {
        const map = new SvelteMap<string, RecipeSummary>();

        for (const recipe of favoriteStore.items) {
            map.set(recipe.id, recipe);
        }

        for (const recipe of customRecipes.list()) {
            map.set(recipe.id, {
                id: recipe.id,
                title: recipe.title,
                thumb: recipe.thumb,
                area: recipe.area,
                country: recipe.country,
                category: recipe.category,
                isCustom: true
            });
        }

        return [...map.values()];
    });

    const recipes = $derived(
        searchQuery.trim()
            ? searchResults
            : localRecipes
    );

    async function search() {
        const query = searchQuery.trim();

        if (!query) {
            searchResults = [];
            searchError = '';
            return;
        }

        isSearching = true;
        searchError = '';

        try {
            const response = await searchRecipes(query);

            if(!response){
                throw new Error('Unable to search recipes.');
            }

            searchResults = response as RecipeSummary[];
        } catch (error) {
            searchResults = [];

            searchError =
                error instanceof Error
                    ? error.message
                    : 'Unable to search recipes.';
        } finally {
            isSearching = false;
        }
    }

    let searchTimer: ReturnType<typeof setTimeout> | undefined;

    function handleSearchInput(event: CustomEvent<string>) {
		searchQuery = event.detail;

		clearTimeout(searchTimer);

		searchTimer = setTimeout(() => {
			search();
		}, DEBOUNCE_MS);
	}
    
    function selectRecipe(recipe: RecipeSummary) {
        if (!mealPlanPicker.date) {
            return;
        }

        mealPlan.add(
            mealPlanPicker.date,
            mealPlanPicker.slot,
            recipe
        );

        mealPlanPicker.close();
        searchQuery = '';
        searchResults = [];
    }

    function close() {
        mealPlanPicker.close();
        searchQuery = '';
        searchResults = [];
        searchError = '';
    }
</script>

<rc-modal
    open={mealPlanPicker.isOpen}
    modalTitle="Add a meal"
    onclose={close}
>
    <div class="picker">
        <div class="search">
            <search-bar
                placeholder="Search recipes..."
                onvalueChange={handleSearchInput}
                onclear={()=> {
                    searchQuery = '';
                    searchResults = [];
                    searchError = '';
                }}
            ></search-bar>
        </div>

        {#if isSearching}
            <p class="status">
                Searching recipes...
            </p>
        {:else if searchError}
            <p class="status error">
                {searchError}
            </p>
        {:else if recipes.length === 0}
            <p class="status">
                No recipes found.
            </p>
        {:else}
            <div class="recipe-list">
                {#each recipes as recipe (recipe.id)}
                    <button
                        type="button"
                        class="recipe-option"
                        onclick={() =>
                            selectRecipe(recipe)}
                    >
                        <img src={recipe.thumb} alt=""/>

                        <span>
                            <strong>{recipe.title}</strong>

                            {#if recipe.category}
                                <small>{recipe.category}</small>
                            {/if}
                        </span>

                        <span class="material-symbols-outlined" aria-hidden="true">
                            add
                        </span>
                    </button>
                {/each}
            </div>
        {/if}
    </div>
</rc-modal>

<style>
    .picker {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .search {
        position: relative;
    }

    .recipe-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        max-height: 360px;
        overflow-y: auto;
    }

    .recipe-option {
        display: grid;
        grid-template-columns: 48px minmax(0, 1fr) 24px;
        align-items: center;

        gap: 0.75rem;

        width: 100%;
        padding: 0.5rem;

        border: 1px solid #e5e5e0;
        border-radius: 8px;

        background: #fff;
        color: var(--title-color);

        text-align: left;
        cursor: pointer;
    }

    .recipe-option:hover {
        border-color: var(--accent);
        background: #f8f8f6;
    }

    .recipe-option img {
        width: 48px;
        height: 48px;

        border-radius: 6px;

        object-fit: cover;
    }

    .recipe-option > span:nth-child(2) {
        min-width: 0;

        display: flex;
        flex-direction: column;
        gap: 0.15rem;
    }

    .recipe-option strong {
        overflow: hidden;

        font-size: 0.8rem;
        font-weight: 600;

        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .recipe-option small {
        color: var(--muted-color);
        font-size: 0.7rem;
    }

    .recipe-option
        .material-symbols-outlined {
        color: var(--accent);
        font-size: 1.1rem;
    }

    .status {
        margin: 1rem 0;
        color: var(--muted-color);
        font-size: 0.875rem;
        text-align: center;
    }

    .status.error {
        color: #a33;
    }
</style>
