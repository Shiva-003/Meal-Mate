<script lang="ts">
    import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';
    import { mealPlan } from '$lib/store/mealPlan.svelte';
    import { favoriteStore } from '$lib/store/favorites.svelte';
    import { customRecipes } from '$lib/store/recipes.svelte';
    import type { MealSlot } from '$lib/types/mealPlan';
    import type { RecipeSummary } from '$lib/types/recipe';
    import { getWeekDays } from '$lib/utils/week';
    import { searchRecipes } from '$lib/services/recipeService';
    import { SvelteMap } from 'svelte/reactivity';

    const DEBOUNCE_MS = 300;

    let searchQuery = $state('');

    let searchResults = $state<RecipeSummary[]>([]);
    let isSearching = $state(false);
    let searchError = $state('');

    let selectedDate = $state<string | null>(null);

    let selectedSlot = $state<MealSlot | null>(null);

    const currentWeekDays = $derived.by(() => getWeekDays(0));

    $effect(() => {
        if (!mealPlanPicker.isOpen) {
            return;
        }

        selectedDate = mealPlanPicker.date ?? null;
        selectedSlot = mealPlanPicker.slot ?? null;
    });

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

     const selectedRecipe = $derived(mealPlanPicker.recipe);

    const existingMeal = $derived.by(() => {
        if (!selectedDate || !selectedSlot) {
            return null;
        }

        return mealPlan.getForDateAndSlot(
            selectedDate,
            selectedSlot
        );
    });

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

    function clearSearch() {
        searchQuery = '';
        searchResults = [];
        searchError = '';
    }

    function selectRecipe(recipe: RecipeSummary) {
        /*
         * If the modal is being used from the Planner,
         * selecting a recipe should immediately add it.
         */
        if (mealPlanPicker.date && mealPlanPicker.slot) {
            mealPlan.add(
                mealPlanPicker.date,
                mealPlanPicker.slot,
                recipe
            );

            close();
            return;
        }

        /*
         * If opened from a recipe card,
         * save the selected recipe and let the user
         * choose day + meal slot.
         */
        mealPlanPicker.recipe = recipe;
    }

    function selectDate(date: string) {
        selectedDate = date;
    }

    function selectSlot(slot: MealSlot) {
        selectedSlot = slot;
    }

    function addSelectedRecipe() {
         if (!selectedRecipe || !selectedDate || !selectedSlot) {
            return;
        }

        mealPlan.add(
            selectedDate,
            selectedSlot,
            selectedRecipe
        );

        close();
    }

    function close() {
        mealPlanPicker.close();

        searchQuery = '';
        searchResults = [];
        searchError = '';
        selectedDate = null;
        selectedSlot = null;
    }
</script>

<rc-modal
    open={mealPlanPicker.isOpen}
    modal-title="Add to meal planner"
    onclose={close}
>
    <div class="picker">

        {#if selectedRecipe}
            <div class="selected-recipe">
                {#if selectedRecipe.thumb}
                    <img src={selectedRecipe.thumb} alt=""/>
                {/if}

                <div>
                    <strong>{selectedRecipe.title}</strong>

                    {#if selectedRecipe.category}
                        <span>{selectedRecipe.category}</span>
                    {/if}
                </div>
            </div>

            <div class="section">
                <h3>Choose a day</h3>

                <div class="days">
                    {#each currentWeekDays as day (day.date)}
                        <button type="button"
                            class:active={ selectedDate === day.date}
                            class:today={ day.isToday }
                            onclick={() => selectDate( day.date )}
                        >
                            <span class="day-name">{day.shortDayName}</span>
                            <strong>{day.dayNumber}</strong>

                            {#if day.isToday}
                                <small>Today</small>
                            {/if}
                        </button>
                    {/each}
                </div>
            </div>

            <div class="section">
                <h3>Choose a meal</h3>

                <div class="meal-slots">
                    <button type="button"
                        class:active={ selectedSlot === 'breakfast' }
                        onclick={() => selectSlot('breakfast')}
                    >
                        <span class="material-symbols-outlined" aria-hidden="true">
                            free_breakfast
                        </span>

                        Breakfast
                    </button>

                    <button type="button"
                        class:active={ selectedSlot === 'lunch' }
                        onclick={() => selectSlot('lunch')}
                    >
                        <span class="material-symbols-outlined" aria-hidden="true">
                            lunch_dining
                        </span>

                        Lunch
                    </button>

                    <button type="button"
                        class:active={ selectedSlot === 'dinner' }
                        onclick={() => selectSlot('dinner')}
                    >
                        <span class="material-symbols-outlined" aria-hidden="true">
                            dinner_dining
                        </span>

                        Dinner
                    </button>
                </div>
            </div>

            {#if existingMeal}
                <div class="replacement-message">
                    <span class="material-symbols-outlined" aria-hidden="true">
                        info
                    </span>

                    <span>
                        {selectedDate &&
                            currentWeekDays.find(
                                (day) => day.date === selectedDate
                            )?.shortDayName}

                        {selectedSlot}
                        currently has
                        <strong>{existingMeal.recipe.title}</strong>.
                        Adding this recipe will
                        replace it.
                    </span>
                </div>
            {/if}

            <div class="actions">
                <button
                    type="button"
                    class="cancel-button"
                    onclick={close}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    class="add-button"
                    disabled={ !selectedDate || !selectedSlot }
                    onclick={addSelectedRecipe}
                >
                    {existingMeal
                        ? 'Replace meal'
                        : 'Add to planner'}
                </button>
            </div>

        {:else}
            <div class="search">
                <search-bar
                    placeholder="Search recipes..."
                    onvalueChange={handleSearchInput}
                    onclear={clearSearch}
                ></search-bar>
            </div>

            {#if isSearching}
                <p class="status">Searching recipes...</p>

            {:else if searchError}
                <p class="status error">{searchError}</p>

            {:else if recipes.length === 0}
                <p class="status">No recipes found.</p>

            {:else}
                <div class="recipe-list">
                    {#each recipes as recipe (recipe.id)}
                        <button
                            type="button"
                            class="recipe-option"
                            onclick={() => selectRecipe( recipe)}
                        >
                            {#if recipe.thumb}
                                <img src={recipe.thumb} alt=""/>
                            {:else}
                                <div class="image-placeholder">
                                    <span class="material-symbols-outlined" aria-hidden="true">
                                        restaurant
                                    </span>
                                </div>
                            {/if}

                            <span class="recipe-info">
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
        {/if}
    </div>
</rc-modal>

<style>
    .picker {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;

        min-width: min(
            100%,
            520px
        );
    }

    .search {
        width: 100%;
    }

    .status {
        margin: 0;
        padding: 2rem 1rem;

        text-align: center;

        color: var(--muted-color);
        font-size: 0.875rem;
    }

    .status.error {
        color: #a33;
    }

    .recipe-list {
        display: flex;
        flex-direction: column;

        max-height: 420px;
        overflow-y: auto;

        gap: 0.5rem;
    }

    .recipe-option {
        display: flex;
        align-items: center;

        gap: 0.75rem;

        width: 100%;

        padding: 0.6rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--title-color);

        text-align: left;

        font: inherit;

        cursor: pointer;
    }

    .recipe-option:hover {
        border-color: var(--accent);
        background: #f5f5f3;
    }

    .recipe-option img,
    .image-placeholder {
        width: 48px;
        height: 48px;

        flex-shrink: 0;

        border-radius: 6px;

        object-fit: cover;
    }

    .image-placeholder {
        display: grid;
        place-items: center;

        background: #f0f0ed;
        color: var(--muted-color);
    }

    .recipe-info {
        display: flex;
        flex-direction: column;

        min-width: 0;

        flex: 1;

        gap: 0.2rem;
    }

    .recipe-info strong {
        overflow: hidden;

        font-size: 0.875rem;

        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .recipe-info small {
        color: var(--muted-color);
        font-size: 0.75rem;
    }

    .selected-recipe {
        display: flex;
        align-items: center;

        gap: 0.75rem;

        padding-bottom: 1rem;

        border-bottom: 1px solid #e5e5e0;
    }

    .selected-recipe img {
        width: 64px;
        height: 64px;

        flex-shrink: 0;

        border-radius: 8px;

        object-fit: cover;
    }

    .selected-recipe > div {
        display: flex;
        flex-direction: column;

        gap: 0.25rem;
    }

    .selected-recipe strong {
        color: var(--title-color);
        font-size: 1rem;
    }

    .selected-recipe span {
        color: var(--muted-color);
        font-size: 0.75rem;
    }

    .section {
        display: flex;
        flex-direction: column;

        gap: 0.65rem;
    }

    .section h3 {
        margin: 0;

        color: var(--title-color);

        font-size: 0.875rem;
        font-weight: 600;
    }

    .days {
        display: grid;

        grid-template-columns:
            repeat(7, minmax(0, 1fr));

        gap: 0.35rem;
    }

    .days button {
        display: flex;
        flex-direction: column;

        align-items: center;

        gap: 0.15rem;

        padding: 0.55rem 0.25rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--title-color);

        font: inherit;

        cursor: pointer;
    }

    .days button:hover {
        border-color: var(--accent);
    }

    .days button.active {
        border-color: var(--accent);

        background: var(--accent);
        color: #fff;
    }

    .days button.today:not(.active) {
        border-color: var(--accent);
    }

    .day-name {
        font-size: 0.7rem;
        font-weight: 600;
    }

    .days strong {
        font-size: 0.95rem;
    }

    .days small {
        font-size: 0.6rem;
    }

    .meal-slots {
        display: grid;

        grid-template-columns:
            repeat(3, 1fr);

        gap: 0.5rem;
    }

    .meal-slots button {
        display: flex;
        align-items: center;
        justify-content: center;

        gap: 0.4rem;

        padding: 0.65rem 0.5rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--title-color);

        font: inherit;
        font-size: 0.8rem;
        font-weight: 600;

        cursor: pointer;
    }

    .meal-slots button:hover {
        border-color: var(--accent);
    }

    .meal-slots button.active {
        border-color: var(--accent);

        background: var(--accent);
        color: #fff;
    }

    .meal-slots .material-symbols-outlined {
        font-size: 1rem;
    }

    .replacement-message {
        display: flex;
        align-items: flex-start;

        gap: 0.5rem;

        padding: 0.75rem;

        border-radius: 8px;

        background: #f5f5f3;

        color: var(--muted-color);

        font-size: 0.75rem;
        line-height: 1.5;
    }

    .replacement-message
        .material-symbols-outlined {
        flex-shrink: 0;

        color: var(--accent);

        font-size: 1rem;
    }

    .replacement-message strong {
        color: var(--title-color);
    }

    .actions {
        display: flex;
        justify-content: flex-end;

        gap: 0.5rem;

        padding-top: 1rem;

        border-top: 1px solid #e5e5e0;
    }

    .actions button {
        padding: 0.65rem 1rem;

        border-radius: 8px;

        font: inherit;
        font-size: 0.8rem;
        font-weight: 600;

        cursor: pointer;
    }

    .cancel-button {
        border: 1px solid #d7d7d3;

        background: transparent;
        color: var(--title-color);
    }

    .cancel-button:hover {
        border-color: var(--accent);
    }

    .add-button {
        border: 1px solid var(--accent);

        background: var(--accent);
        color: #fff;
    }

    .add-button:hover:not(:disabled) {
        opacity: 0.92;
    }

    .add-button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    @media (max-width: 500px) {
        .days {
            gap: 0.2rem;
        }

        .days button {
            padding-inline: 0.1rem;
        }

        .meal-slots {
            grid-template-columns: 1fr;
        }
    }
</style>