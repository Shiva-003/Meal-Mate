<script lang="ts">
	import { onMount } from 'svelte';
	import { browseByCategory, listCategories, searchRecipes } from '$lib/services/recipeService';
	import type { RecipeSummary, Category } from '$lib/types/recipe';
	import { favoriteActions } from '$lib/utils/favoriteActions';
	import { goto } from '$app/navigation';
	import { toastStore } from '$lib/store/toast.svelte';
	import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';

	const PAGE_SIZE = 9;
	const DEFAULT_CATEGORY = 'Dessert';
	const DEBOUNCE_MS = 300;

	let categories = $state<Category[]>([]);
	let selectedCategory = $state<string>(DEFAULT_CATEGORY);
	let allResults = $state<RecipeSummary[]>([]);
	let visibleCount = $state(PAGE_SIZE);

	let loading = $state(true);
	let error = $state<string | null>(null);

	let searchQuery = $state('');
	let isSearching = $state(false);

	let searchTimeout: ReturnType<typeof setTimeout>;

	const visibleRecipes = $derived(allResults.slice(0, visibleCount));
	const hasMore = $derived(visibleCount < allResults.length);

	onMount(async () => {
		try {
			categories = await listCategories();
			await fetchRecipes();
		} catch {
			error = 'Could not load categories. Please try again.';
			loading = false;
		}
	});

	async function fetchRecipes() {
		loading = true;
		error = null;
		visibleCount = PAGE_SIZE;

		try {
			if (searchQuery.trim()) {
				isSearching = true;
				allResults = await searchRecipes(
					searchQuery.trim()
				);
			} else {
				isSearching = false;
				allResults =
					await browseByCategory(selectedCategory);
			}
		} catch {
			allResults = [];
			error = 'Could not load recipes. Please try again.';
			toastStore.error(error);
		} finally {
			loading = false;
			isSearching = false;
		}
	}

	function handleSearchInput(event: CustomEvent<string>) {
		searchQuery = event.detail;

		clearTimeout(searchTimeout);

		searchTimeout = setTimeout(() => {
			fetchRecipes();
		}, DEBOUNCE_MS);
	}

	function handleSearchClear() {
		clearTimeout(searchTimeout);
		searchQuery = '';
		fetchRecipes();
	}


	function loadMore() {
		visibleCount += PAGE_SIZE;
	}

	function handleChipClicked(category: string) {
		if (category === selectedCategory) {
			return;
		}

		clearTimeout(searchTimeout);

		searchQuery = '';
		selectedCategory = category;
		fetchRecipes();
	}

	function handleChipKeyDown(event: KeyboardEvent, category: string) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleChipClicked(category);
		}
	}

	function handleCardClicked(id: string){
		goto(`/recipe/${id}`)
	}
</script>

<svelte:head>
	<title>Discover Recipes | Meal Mate</title>
	<meta
		name="description"
		content="Discover delicious recipes and find your next meal with Meal Mate."
	/>
</svelte:head>

<section class="discover page-container" aria-labelledby="discover-title">
	<header class="page-header page-header--underlined">
		<div>
			<p class="page-eyebrow">Explore</p>
			<h1 class="page-title">Discover recipes</h1>
			<p class="page-description page-description--narrow">
				Find something delicious for your next meal.
			</p>
		</div>
	</header>

	<div class="search-section">
		<search-bar
			placeholder="Search recipes..."
			onvalueChange={handleSearchInput}
			onclear={handleSearchClear}
		></search-bar>
	</div>

	{#if !searchQuery.trim()}
		<nav class="categories" aria-label="Recipe categories">
			{#each categories as category (category.id)}
				<filter-chip
					role="button"
					tabindex="0"
					name={category.name}
					aria-pressed={selectedCategory === category.name}
					onclick={() => handleChipClicked(category.name)}
					onkeydown={(event: KeyboardEvent) =>
						handleChipKeyDown(event, category.name)}
				>
				</filter-chip>
			{/each}
		</nav>
	{/if}

	{#if loading}
		<div class="state" aria-live="polite">
			<div class="spinner" aria-hidden="true"></div>
			<p>Finding delicious recipes...</p>
		</div>
	{:else if error}
		<div class="state error-state" role="alert">
			<p>{error}</p>

			<button class="retry-button" onclick={fetchRecipes}>
				Try again
			</button>
		</div>
	{:else if allResults.length === 0}
		<div class="state">
			<div class="empty-icon" aria-hidden="true">
				<span class="material-symbols-outlined">
					restaurant
				</span>
			</div>
			<h2>No recipes found</h2>
			<p>Try selecting another category.</p>
		</div>
	{:else}
		<div class="results-header">
			<h2>
				{searchQuery.trim()
					? `Search results for "${searchQuery.trim()}"`
					: selectedCategory}
			</h2>

			<span>{allResults.length} recipes</span>
		</div>

		<div class="recipe-grid">
			{#each visibleRecipes as recipe (recipe.id)}
				<recipe-card
					cardTitle={recipe.title}
					image={recipe.thumb}
					area={recipe.area}
					isFavorite={favoriteActions.isFavorite(recipe.id)}
					onfavoriteToggle={() => favoriteActions.toggleFavorite(recipe)}
					oncardClick={() => handleCardClicked(recipe.id)}
				>
					<button
						type="button"
						class="planner-button"
						onclick={() => mealPlanPicker.openForRecipe(recipe)}
					>
						<span class="material-symbols-outlined">
							event
						</span>

						Add to planner
					</button>
				</recipe-card>
			{/each}
		</div>

		{#if hasMore}
			<div class="load-more">
				<button  class="load-more-button" onclick={loadMore}>
					Load more
				</button>
			</div>
		{/if}
	{/if}
</section>

<style>
	.categories {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 2rem;
    overflow-x: auto;
    scrollbar-width: none;
}

.categories::-webkit-scrollbar {
    display: none;
}

@media (max-width: 600px) {
    .categories {
        margin-inline: -1rem;
        padding-inline: 1rem;
    }
}
</style>