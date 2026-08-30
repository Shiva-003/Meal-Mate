<script lang="ts">
	import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
    import { favoriteActions } from "$lib/utils/favoriteActions";
    import { mealPlanActions } from "$lib/utils/mealPlanActions";
    
    const PAGE_SIZE = 9;
    
    let searchQuery = $state('');
    let visibleCount = $state(PAGE_SIZE);
    
    const filteredFavorites = $derived( 
        favoriteActions.items.filter((recipe) => 
            recipe.title .toLowerCase() 
            .includes(searchQuery.trim().toLowerCase()) 
        ) 
    ); 

    const visibleFavorites = $derived(
        filteredFavorites.slice(0, visibleCount)
    );

    const hasMore = $derived(
        visibleCount < filteredFavorites.length
    );

    const favoriteCount = $derived(favoriteActions.count); 
    const filteredFavoriteCount = $derived(filteredFavorites.length); 

    function loadMore() {
        visibleCount += PAGE_SIZE;
    }
    
    function handleCardClicked(id: string) { 
        goto(resolve(`/recipe/${id}`)); 
    } 
    
    function handleSearchInput(event: CustomEvent<string>) { 
        searchQuery = event.detail; 
        visibleCount = PAGE_SIZE;
    }

    function handleSearchClear() { 
        searchQuery = ''; 
        visibleCount = PAGE_SIZE;
    }
</script>


<svelte:head>
    <title>Favorites | Meal Mate</title>

    <meta
        name="description"
        content="View your favorite recipes."
    />
</svelte:head>

<section class="favorites page-container">
    <header class="page-header page-header--underlined">
        <div>
            <p class="page-eyebrow">Saved</p>

            <h1 class="page-title">Your favorites</h1>
            
            <p class="page-description">
                Reciepes you've saved for later.
            </p>
        </div>
    </header>

    <div class="search-section"> 
        <search-bar 
            placeholder="Search favorites..." 
            onvalueChange={handleSearchInput} 
            onclear={handleSearchClear} 
        ></search-bar> 
    </div> 
    
    {#if favoriteCount === 0}
        <div class="state">
            <div class="state-icon" aria-hidden="true">
                <span class="material-symbols-outlined">
                    favorite
                </span>
            </div>

            <h2>No favorites yet</h2>

            <p>Save recipes from Discover and they'll appear here.</p>
        </div>
    {:else if filteredFavorites.length === 0} 
        <div class="state"> 
            <div class="state-icon" aria-hidden="true" > 
                <span class="material-symbols-outlined"> search_off </span> 
            </div> 
            
            <h2>No favorites found</h2> 
            <p> No saved recipes match "{searchQuery}". </p> 
        </div>
    {:else}
        <div class="results-header">
            <h2>
                {searchQuery.trim() 
                    ? `Search results for "${searchQuery.trim()}"` 
                    : 'Saved recipes'}
            </h2>

            <span>
                {searchQuery.trim() 
                    ? `${filteredFavoriteCount} of ${favoriteCount}` 
                    : `${favoriteCount} ${ favoriteCount === 1 ? 'recipe' : 'recipes' }`}
            </span>
        </div>


        <div class="recipe-grid">
            {#each visibleFavorites as recipe(recipe.id)}
                <recipe-card
                    cardTitle={recipe.title}
                    image={recipe.thumb}
                    area={recipe.area}
                    isFavorite={true}
                    onfavoriteToggle={() => favoriteActions.toggleFavorite(recipe)}
                    oncardClick={() => handleCardClicked(recipe.id)}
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
                </recipe-card>
            {/each}
        </div>

        {#if hasMore} 
            <div class="load-more" > 
                <button onclick={loadMore} class="load-more-button">Load more</button> 
            </div> 
        {/if}
    {/if}
</section>