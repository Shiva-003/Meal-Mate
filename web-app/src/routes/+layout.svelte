<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import favicon from '$lib/assets/favicon.svg';
	import { defineCustomElements } from "@shivamjayara/ui-packages/loader";
	import Navbar from '$lib/components/Navbar.svelte';
	import { favoriteStore } from '$lib/store/favorites.svelte';
	import { customRecipes } from '$lib/store/recipes.svelte';
	import { mealPlan } from '$lib/store/mealPlan.svelte';
	import { toastStore } from '$lib/store/toast.svelte';

	let { children } = $props();

	if(browser){
		defineCustomElements()
	}

	const toastItems = $derived(
		$state.snapshot(toastStore.items)
	);

	onMount(() => {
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
