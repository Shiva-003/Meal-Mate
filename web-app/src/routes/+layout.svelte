<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/favicon.svg';
	import Navbar from '$lib/components/Navbar.svelte';
	import { favoriteStore } from '$lib/store/favorites.svelte';
	import { customRecipes } from '$lib/store/recipes.svelte';
	import { mealPlan } from '$lib/store/mealPlan.svelte';
	import { toastStore } from '$lib/store/toast.svelte';
	import MealPlanPickerModal from '$lib/components/MealPlanPickerModal.svelte';
	import { mealPlanActions } from '$lib/utils/mealPlanActions';

	let { children } = $props();

	const toastItems = $derived(
		$state.snapshot(toastStore.items)
	);

	onMount(async () => {
		// Load Stencil components only in the browser. 
		await Promise.all([
			import('@shivamjayara/ui-packages/recipe-card'),
			import('@shivamjayara/ui-packages/filter-chip'),
			import('@shivamjayara/ui-packages/search-bar'),
			import('@shivamjayara/ui-packages/toast-container'),
			import('@shivamjayara/ui-packages/rc-modal'),
			import('@shivamjayara/ui-packages/rc-day-column')
		]);
		
		favoriteStore.loadInitialData();
		customRecipes.loadInitialData();
		mealPlan.loadInitialData();
	})

</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<toast-container
		toasts={toastItems}
		ontoastDismiss={(event) =>
			toastStore.dismiss(event.detail)}
	></toast-container>

	<Navbar />

	<main class="page-content">
		{@render children()}
	</main>

	<!-- Meal Picker planner modal -->
	 {#if mealPlanActions.picker.isOpen}
		<MealPlanPickerModal />
	{/if}
</div>

<style>
	:global(:root) {
		--page-padding: clamp(1rem, 4vw, 3rem);
		--title-color: #201f1d;
		--muted-color: #6f6f6c;
		--accent: #2f7a5f;
	}

	:global(body){
		margin: 0;
	}

	.page-content {
		padding-inline: var(--page-padding);
	}
</style>
