<script lang="ts">
    import { page } from '$app/state';

    const navLinks = [
        { href: '/', label: 'Discover' },
        { href: '/favorites', label: 'Favorites' },
        { href: '/planner', label: 'Planner' },
        { href: '/my-recipes', label: 'My Recipes'}
    ];

    let currentPath = $derived(page.url.pathname);
</script>

<nav class="menu" aria-label="Main navigation">
    <div class="container">
        <div class="logo">
            <span class="material-symbols-outlined">
                restaurant
            </span>
            <a href="/" aria-label="Meal Mate home">
                Meal Mate
            </a>
        </div>
    
        <div class="options-container">
            <div class="links">
                {#each navLinks as link (link.href)}
                    <a
                        href={link.href}
                        class="nav-link"
                        class:active={currentPath === link.href}
                        aria-current={currentPath === link.href ? 'page' : undefined}
                    >
                        {link.label}
                    </a>
                {/each}
            </div>
    
            <!-- <button class="add-recipe-btn" type="button">
                <span class="plus" aria-hidden="true">+</span>
                <span>Add recipe</span>
            </button> -->
        </div>
    </div>
</nav>

<style>
    .menu {
        --nav-gap: clamp(1rem, 3vw, 2.5rem);
        --horizontal-padding: clamp(1.5rem, 4vw, 3rem);
        border-bottom: 1px solid var(--accent);
    }

    .container{
        min-height: 72px;
        width: 100%;
		max-width: 1040px;
		margin-inline: auto;
        padding: 0 var(--horizontal-padding);

        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--nav-gap);
    }

    .logo {
        flex-shrink: 0;
    }

    .logo a {
        color: var(--title-color);
        text-decoration: none;
        font-size: clamp(1.25rem, 2vw, 1.5rem);
        font-weight: 600;
        letter-spacing: -0.02em;

        transition:
            color 0.2s ease,
            opacity 0.2s ease;
    }

    .logo a:hover {
        color: var(--accent);
    }

    .options-container {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: clamp(1rem, 2vw, 2rem);

        min-width: 0;
    }

    .links {
        display: flex;
        align-items: center;
        gap: clamp(0.5rem, 1.5vw, 1.5rem);
    }

    .nav-link {
        position: relative;

        padding: 0.65rem 0.15rem;

        color: var(--title-color);
        text-decoration: none;
        font-size: clamp(0.95rem, 1.5vw, 1.05rem);
        font-weight: 500;
        white-space: nowrap;

        transition: color 0.2s ease;
    }

    .nav-link::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;

        height: 2px;
        border-radius: 999px;

        background: var(--accent);

        transform: scaleX(0);
        transform-origin: center;
        transition: transform 0.2s ease;
    }

    .nav-link:hover {
        color: var(--accent);
    }

    .nav-link:hover::after,
    .nav-link.active::after {
        transform: scaleX(1);
    }

    .nav-link.active {
        color: var(--accent);
    }

    .add-recipe-btn {
        flex-shrink: 0;

        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;

        min-height: 40px;
        padding: 0.55rem 0.9rem;

        border: 1px solid #828282;
        border-radius: 8px;

        background: transparent;
        color: var(--title-color);

        font: inherit;
        font-size: clamp(0.9rem, 1.5vw, 1rem);
        font-weight: 500;

        cursor: pointer;

        transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
    }

    .plus {
        font-size: 1.15em;
        line-height: 1;
    }

    .add-recipe-btn:hover {
        transform: translateY(-2px);
        border-color: var(--accent);
        color: var(--accent);
        box-shadow: 0 8px 20px rgba(20, 20, 18, 0.1);
    }

    .add-recipe-btn:active {
        transform: translateY(0);
    }

    .nav-link:focus-visible,
    .logo a:focus-visible,
    .add-recipe-btn:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 4px;
        border-radius: 4px;
    }

    @media (max-width: 700px) {
        .menu {
            min-height: auto;
            padding-top: 1rem;
            padding-bottom: 1rem;

            align-items: flex-start;
            flex-wrap: wrap;
        }

        .options-container {
            width: 100%;
            justify-content: space-between;
            gap: 1rem;
        }

        .links {
            flex: 1;
            justify-content: space-between;
            gap: 0.5rem;
        }

        .nav-link {
            padding: 0.5rem 0;
        }
    }

    @media (max-width: 480px) {
        .menu {
            flex-direction: column;
            align-items: stretch;
        }

        .logo {
            text-align: center;
        }

        .options-container {
            flex-direction: column;
            align-items: stretch;
        }

        .links {
            justify-content: center;
            gap: 1.25rem;
        }

        .add-recipe-btn {
            width: 100%;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .logo a,
        .nav-link,
        .nav-link::after,
        .add-recipe-btn {
            transition: none;
        }
    }
</style>