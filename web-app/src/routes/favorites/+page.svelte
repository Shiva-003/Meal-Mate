<script lang="ts">
	import { goto } from "$app/navigation";
    import { favoriteActions } from "$lib/utils/favoriteActions";

    let searchQuery = $state('');
    const filteredFavorites = $derived( 
        favoriteActions.items.filter((recipe) => 
            recipe.title .toLowerCase() 
            .includes(searchQuery.trim().toLowerCase()) 
        ) 
    ); 
    const favoriteCount = $derived(favoriteActions.count); 
    const filteredFavoriteCount = $derived(filteredFavorites.length); 
    
    function handleCardClicked(id: string) { 
        goto(`/recipe/${id}`); 
    } 
    
    function handleSearchInput(event: CustomEvent<string>) { 
        searchQuery = event.detail; 
    }

    function handleSearchClear() { 
        searchQuery = ''; 
    }
</script>


<svelte:head>
    <title>Favorites | Meal Mate</title>

    <meta
        name="description"
        content="View your favorite recipes."
    />
</svelte:head>

<section class="favorites">
    <header class="page-header">
        <div>
            <p class="eyebrow">Saved</p>

            <h1>Your favorites</h1>
            
            <p class="description">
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
        <div class="empty-state">
            <div class="empty-icon" aria-hidden="true">
                <span class="material-symbols-outlined">
                    favorite
                </span>
            </div>

            <h2>No favorites yet</h2>

            <p>Save recipes from Discover and they'll appear here.</p>
        </div>
    {:else if filteredFavorites.length === 0} 
        <div class="empty-state"> 
            <div class="empty-icon" aria-hidden="true" > 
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


        <div class="grid">
            {#each filteredFavorites as recipe(recipe.id)}
                <recipe-card
                    cardTitle={recipe.title}
                    image={recipe.thumb}
                    area={recipe.area}
                    isFavorite={true}
                    onfavoriteToggle={() => favoriteActions.toggleFavorite(recipe)}
                    oncardClick={() => handleCardClicked(recipe.id)}
                ></recipe-card>
            {/each}
        </div>
    {/if}
</section>

<style>
    .favorites {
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
        margin-bottom: 2rem;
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

    .empty-state {
        min-height: 280px;

        display: flex;
        flex-direction: column;

        align-items: center;
        justify-content: center;

        gap: 0.5rem;

        text-align: center;

        color: var(--muted-color);
    }

    .empty-state h2 {
        margin: 0;

        color: var(--title-color);

        font-size: 1.25rem;
    }

    .empty-state p {
        margin: 0;
    }

    .empty-icon {
        margin-bottom: 0.5rem;

        color: var(--accent);

        font-size: 3rem;
        line-height: 1;
    }

    @media (max-width: 600px) {
        .favorites {
            padding-block: 1.25rem 2rem;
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