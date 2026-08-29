<script lang="ts">
	import { onMount } from 'svelte';
	import { browseByCategory, listCategories, searchRecipes } from '$lib/services/recipeService';
	import type { RecipeSummary, Category } from '$lib/types/recipe';
	import { favoriteActions } from '$lib/utils/favoriteActions';
	import { goto } from '$app/navigation';
	import { toastStore } from '$lib/store/toast.svelte';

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

<section class="discover" aria-labelledby="discover-title">
	<header class="page-header">
		<div>
			<p class="eyebrow">Explore</p>
			<h1 id="discover-title">Discover recipes</h1>
			<p class="description">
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

		<div class="grid">
			{#each visibleRecipes as recipe (recipe.id)}
				<recipe-card
					cardTitle={recipe.title}
					image={recipe.thumb}
					area={recipe.area}
					isFavorite={favoriteActions.isFavorite(recipe.id)}
					onfavoriteToggle={() => favoriteActions.toggleFavorite(recipe)}
					oncardClick={() => handleCardClicked(recipe.id)}
				></recipe-card>
			{/each}
		</div>

		{#if hasMore}
			<div class="load-more">
				<button onclick={loadMore}>
					Load more
				</button>
			</div>
		{/if}
	{/if}
</section>

<style>
	.discover {
		width: 100%;
		max-width: 1040px;
		margin-inline: auto;
		padding-block: clamp(1.5rem, 4vw, 3rem);
	}

	.page-header {
        display: inline-block;
		margin-bottom: clamp(1.5rem, 3vw, 2.25rem);
        border-bottom: 1px solid var(--accent);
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
		font-size: clamp(2rem, 5vw, 3.25rem);
		line-height: 1.05;
		letter-spacing: -0.04em;
	}

	.description {
		max-width: 550px;
		margin: 0.75rem 0 0;

		color: var(--muted-color);
		font-size: 1rem;
		line-height: 1.6;
	}

	.search-section {
		margin-bottom: 1.25rem;
	}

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

	.load-more {
		display: flex;
		justify-content: center;

		margin-top: 2rem;
	}

	.load-more button,
	.retry-button {
		border: 1px solid #d7d7d3;
		border-radius: 8px;

		background: transparent;
		color: var(--title-color);

		padding: 0.7rem 1.5rem;

		font: inherit;
		font-size: 0.9rem;
		font-weight: 500;

		cursor: pointer;

		transition:
			background 0.2s ease,
			border-color 0.2s ease,
			transform 0.2s ease;
	}

	.load-more button:hover,
	.retry-button:hover {
		background: #f5f5f3;
		border-color: var(--accent);
		transform: translateY(-1px);
	}

	.state {
		min-height: 280px;

		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		gap: 0.5rem;

		text-align: center;
		color: var(--muted-color);
	}

	.state p {
		margin: 0;
	}

	.state h2 {
		margin: 0;

		color: var(--title-color);
		font-size: 1.25rem;
	}

	.empty-icon {
		margin-bottom: 0.5rem;
		font-size: 2rem;
	}

	.error-state {
		color: #a33;
	}

	.retry-button {
		margin-top: 0.75rem;
	}

	.spinner {
		width: 28px;
		height: 28px;

		border: 3px solid #e4e4e0;
		border-top-color: var(--accent);
		border-radius: 50%;

		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 600px) {
		.discover {
			padding-block: 1.25rem 2rem;
		}

		.categories {
			margin-inline: -1rem;
			padding-inline: 1rem;
		}

		.results-header {
			margin-bottom: 0.75rem;
		}

		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.75rem;
		}
	}

	@media (max-width: 400px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: none;
		}

		.load-more button,
		.retry-button {
			transition: none;
		}
	}
</style>