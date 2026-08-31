# Meal Mate — Recipe Finder & Meal Planner

Meal Mate is a modern recipe discovery and meal planning application built with **Svelte 5, SvelteKit, StencilJS, TypeScript, and TheMealDB**.

Users can discover recipes, search and filter them, view recipe details, manage favorites, create their own recipes, and organize meals into a weekly planner.

The project also includes a reusable **StencilJS Web Component library**, published as an npm package and consumed by the SvelteKit application.

## Table of Contents

* [Features](#features)

  * [Recipe Discovery](#recipe-discovery)
  * [Recipe Details](#recipe-details)
  * [My Recipes](#my-recipes)
  * [Favorites](#favorites)
  * [Weekly Meal Planner](#weekly-meal-planner)
  * [Toast Notifications](#toast-notifications)
* [Tech Stack](#tech-stack)

  * [Application](#application)
  * [Component Library](#component-library)
* [Architecture](#architecture)

  * [StencilJS](#stenciljs)
  * [SvelteKit](#sveltekit)
  * [Core Principle](#core-principle)
* [Svelte → Stencil Integration](#svelte--stencil-integration)

  * [Properties](#properties)
  * [Custom Events](#custom-events)
  * [Slots](#slots)
* [Stencil UI Library](#stencil-ui-library)
* [Local Development with npm link](#local-development-with-npm-link)
* [Publishing to npm](#publishing-to-npm)
* [Installation](#installation)
* [Using the Stencil Package in SvelteKit](#using-the-stencil-package-in-sveltekit)

  * [Vite Configuration](#vite-configuration)
  * [Component Initialization](#component-initialization)
* [Development Setup](#development-setup)

  * [Prerequisites](#prerequisites)
  * [Install SvelteKit Dependencies](#install-sveltekit-dependencies)
  * [Install Stencil Library Dependencies](#install-stencil-library-dependencies)
* [Start the Development Server](#start-the-development-server)
* [Production Build](#production-build)
* [Deployment](#deployment)
* [Persistence](#persistence)
* [Assumptions](#assumptions)

  * [External Recipes](#external-recipes)
  * [Custom Recipes](#custom-recipes)
  * [Favorites](#favorites-1)
  * [Meal Plan](#meal-plan)
  * [Meal Slots](#meal-slots)
  * [Authentication](#authentication)
  * [Database](#database)
* [Links](#links)

  * [npm Package](#npm-package)
  * [GitHub Repository](#github-repository)
  * [Deployed Application](#deployed-application)
* [Author](#author)

---

## Features

### Recipe Discovery

* Browse recipes by category.
* Search recipes using TheMealDB.
* Filter recipes by category.
* Display recipes in a responsive recipe-card grid.
* Load more recipes.
* Add recipes to the weekly meal planner.
* Add or remove recipes from favorites.

### Recipe Details

Available at `/recipe/[id]`.

* Recipe image and title.
* Category, cuisine/area, country, and tags when available.
* Ingredients and measurements.
* Step-by-step cooking instructions.
* YouTube recipe link when provided.
* Original/source link when provided.
* Additional recipe metadata when available.
* Favorite/unfavorite action.
* Browser-history Back navigation.

### My Recipes

Users can create and manage their own recipes.

* Add recipes.
* Edit user-created recipes.
* Delete user-created recipes.
* Validate recipe input before saving.
* Dynamically add or remove ingredients.
* Persist custom recipes locally.

### Favorites

* Add or remove recipes from favorites.
* View all favorite recipes.
* Persist favorites using `localStorage`.
* Display a filled red heart for favorited recipes.
* Store recipe snapshots so the Favorites page does not need to re-fetch recipe data.

### Weekly Meal Planner

* Navigate between weeks.
* Display Monday through Sunday.
* Add breakfast, lunch, or dinner.
* Add recipes from recipe cards or recipe details.
* Replace an existing meal.
* Remove planned meals.
* Persist the meal plan using `localStorage`.
* Support both TheMealDB recipes and user-created recipes.

### Toast Notifications

The application provides feedback for actions such as:

* Favorite changes.
* Recipe creation, updates, and deletion.
* Meal planner actions.
* API and user-facing errors.

---

## Tech Stack

### Application

* **Svelte 5**
* **SvelteKit**
* **TypeScript**
* **Zod** — recipe form validation
* **Axios** — API requests
* **TheMealDB** — recipe data
* **localStorage** — client-side persistence

### Component Library

* **StencilJS**
* npm package: **[@shivamjayara/ui-packages](https://www.npmjs.com/package/@shivamjayara/ui-packages)**

---

## Architecture

The project separates reusable UI components from application-specific logic.

### StencilJS

Stencil provides reusable Web Components and their UI interaction behavior:

* `recipe-card`
* `filter-chip`
* `search-bar`
* `toast-container`
* `rc-modal`
* `rc-day-column`

### SvelteKit

SvelteKit handles:

* Application state.
* API integration.
* Business logic.
* Routing.
* Form handling and validation.
* Persistence.
* Coordination between pages and Web Components.

### Core Principle

> **Stencil owns reusable UI and UI interaction behavior. Svelte owns application state, business logic, validation, API orchestration, routing, and persistence.**

---

## Svelte → Stencil Integration

The application demonstrates the main Web Component integration patterns.

### Properties

```svelte
<recipe-card
    cardTitle={recipe.title}
    image={recipe.thumb}
    isFavorite={favoriteStore.isFavorite(recipe.id)}
/>
```

Meal planner example:

```svelte
<rc-day-column
    day-name={day.shortDayName}
    day-number={day.dayNumber}
    date={day.date}
    is-today={day.isToday}
    meals={meals}
/>
```

### Custom Events

```svelte
onfavoriteToggle={() =>
    favoriteStore.toggle(recipe)}
```

Meal planner example:

```svelte
onaddMeal={(event) =>
    handleAddMeal(
        event.detail.date,
        event.detail.slot
    )}
```

### Slots

The reusable `rc-modal` component supports application-specific content through slots:

```svelte
<rc-modal>
    <RecipeForm />
</rc-modal>
```

---

## Stencil UI Library

The reusable UI library is published as:

```text
@shivamjayara/ui-packages
```

It currently provides:

```text
recipe-card
filter-chip
search-bar
toast-container
rc-modal
rc-day-column
```

---

## Local Development with npm link

During development, the Stencil package can be linked locally so changes can be tested without publishing every version.

From the UI package directory:

```bash
npm run build
npm link
```

Then navigate to the consuming SvelteKit application:

```bash
npm link @shivamjayara/ui-packages
```

Whenever Stencil components are changed, rebuild the package:

```bash
npm run build
```

The linked application will then use the updated build.

---

## Publishing to npm

When a new version is ready to publish:

### 1. Log in to npm

```bash
npm login
```

### 2. Increment the package version

Update the `version` in `package.json` using semantic versioning.

Typical guidelines:

```text
PATCH → bug fixes
MINOR → backward-compatible features
MAJOR → breaking changes
```

### 3. Build the Stencil package

```bash
npm run build
```

### 4. Publish the scoped package

```bash
npm publish --access public
```

> **Note:** It can take a few minutes for npm's registry to fully index a newly published version. If installation immediately after a successful publish returns `404 Not Found`, wait a few minutes and try again.

---

## Installation

After the package is published:

```bash
npm install @shivamjayara/ui-packages
```

The SvelteKit application consumes the published package rather than importing Stencil components directly from the Stencil source project.

---

## Using the Stencil Package in SvelteKit

### Vite Configuration

Exclude the package from Vite dependency optimization.

For local `npm link` development, Vite may also need access to files outside the application root because Stencil can load generated chunks from the linked package.

Example:

```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [sveltekit()],

    optimizeDeps: {
        exclude: ['@shivamjayara/ui-packages']
    },

    server: {
        fs: {
            allow: ['..']
        }
    }
});
```

### Component Initialization

The application currently does **not** use the Stencil loader:

```ts
import { defineCustomElements } from '@shivamjayara/ui-packages/loader';
```

Instead, the application initializes only the Web Components it uses by importing their published component entry points in the root layout:

```svelte
<script lang="ts">
    import { onMount } from 'svelte';

    onMount(async () => {
        await Promise.all([
            import('@shivamjayara/ui-packages/recipe-card'),
            import('@shivamjayara/ui-packages/filter-chip'),
            import('@shivamjayara/ui-packages/search-bar'),
            import('@shivamjayara/ui-packages/toast-container'),
            import('@shivamjayara/ui-packages/rc-modal'),
            import('@shivamjayara/ui-packages/rc-day-column')
        ]);
    });
</script>
```

This initialization is done from `+layout.svelte` so the Web Components are available throughout the application.

---

# Development Setup

## Prerequisites

* Node.js
* npm

A current LTS Node.js release is recommended.

## Install SvelteKit Dependencies

From the web application directory:

```bash
npm install
```

## Install Stencil Library Dependencies

From the Stencil package directory:

```bash
npm install
```

If developing the library locally with `npm link`, follow the linking steps above.

---

## Start the Development Server

From the SvelteKit application:

```bash
npm run dev
```

The development application is normally available at:

```text
http://localhost:5173
```

The port may differ if the default port is already in use.

---

## Production Build

Build the SvelteKit application:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

# Deployment

The application is intended to be deployed on **Vercel**.

Before deploying:

1. Build the Stencil library.
2. Publish the required Stencil version to npm.
3. Verify that the SvelteKit app consumes the published npm package.
4. Configure required environment variables if applicable.
5. Test Discovery, Favorites, Recipe Details, Recipe Management, and Meal Planner flows.
6. Confirm TheMealDB usage is appropriate for the deployed application.

---

# Persistence

The current version uses browser `localStorage` for client-side persistence.

Stored application data includes:

```text
favorites
custom recipes
meal plan
```

This preserves data across refreshes and browser restarts on the same browser/device.

A future production version could replace localStorage with a backend/database to support authentication, cross-device synchronization, and server-side persistence.

---

# Assumptions

## External Recipes

TheMealDB is the source for external recipe discovery and details.

The application normalizes raw API data into its own application-level recipe model.

## Custom Recipes

User-created recipes are application-owned data and are currently stored in localStorage.

## Favorites

Favorites store recipe snapshots rather than only IDs so they can be rendered without another API lookup.

## Meal Plan

Meal-plan entries store a recipe snapshot and have their own unique IDs so that the same recipe can be planned multiple times.

## Meal Slots

The current planner supports:

```text
Breakfast
Lunch
Dinner
```

## Authentication

Authentication and user accounts are outside the current assignment scope.

## Database

A server/database-backed persistence layer is outside the current version. Browser localStorage is used for persistence.

---

# Links

## npm Package

**[@shivamjayara/ui-packages](https://www.npmjs.com/package/@shivamjayara/ui-packages)**

## GitHub Repository

**[Meal Mate — GitHub](https://github.com/Shiva-003/Meal-Mate)**

## Deployed Application

**[Meal Mate — Live](https://meal-mate-nine-tau.vercel.app/)**

---

# Author

**Shivam Jayara**
