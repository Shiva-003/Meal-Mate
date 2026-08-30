<script lang="ts">
    import { mealPlan } from '$lib/store/mealPlan.svelte';
    import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';

    import { getWeekDays, formatWeekRange } from '$lib/utils/week';


    let weekOffset = $state(0);

    // const weekDays = $derived(getWeekDays(weekOffset));
    const weekDays = $derived.by(() =>
        getWeekDays(weekOffset)
    );

    // const weekRange = $derived(formatWeekRange(weekDays));
    const weekRange = $derived.by(() =>
        formatWeekRange(weekDays)
    );

    function previousWeek() {
        weekOffset -= 1;
    }

    function nextWeek() {
        weekOffset += 1;
    }

    function currentWeek() {
        weekOffset = 0;
    }

    function handleAddMeal(
        date: string,
        slot: 'breakfast' | 'lunch' | 'dinner'
    ) {
        mealPlanPicker.open(date, slot);
    }

    function handleRemoveMeal(id: string) {
        mealPlan.remove(id);
    }
</script>

<svelte:head>
    <title>Meal Planner | Meal Mate</title>

    <meta
        name="description"
        content="Plan your meals for the week."
    />
</svelte:head>

<section
    class="planner page-container"
    aria-labelledby="planner-title"
>
    <header class="page-header page-header--split">
        <div>
            <p class="page-eyebrow">
                Weekly planning
            </p>

            <h1 class="page-title">
                Meal Planner
            </h1>

            <p class="page-description">
                Plan your meals for the week.
            </p>
        </div>

        <div class="week-controls">
            <button
                type="button"
                onclick={previousWeek}
                aria-label="Previous week"
            >
                <span
                    class="material-symbols-outlined"
                    aria-hidden="true"
                >
                    chevron_left
                </span>
            </button>

            <button
                type="button"
                class="today-button"
                onclick={currentWeek}
            >
                Today
            </button>

            <button
                type="button"
                onclick={nextWeek}
                aria-label="Next week"
            >
                <span
                    class="material-symbols-outlined"
                    aria-hidden="true"
                >
                    chevron_right
                </span>
            </button>
        </div>
    </header>

    <div class="week-heading">
        <h2>
            {weekRange}
        </h2>

        <span>
            {mealPlan.count}
            {mealPlan.count === 1
                ? 'meal planned'
                : 'meals planned'}
        </span>
    </div>

    <div class="planner-grid">
        {#each weekDays as day (day.date)}
            {@const meals = mealPlan.getForDate(day.date)
                    .map((entry) => ({
                        id: entry.id,
                        title: entry.recipe.title,
                        thumb: entry.recipe.thumb,
                        slot: entry.slot
                    }))}

            <rc-day-column
                day-name={day.shortDayName}
                day-number={day.dayNumber}
                date={day.date}
                is-today={day.isToday}
                meals={meals}
                onaddMeal={(event) =>
                    handleAddMeal(
                        event.detail.date,
                        event.detail.slot
                    )}
                onremoveMeal={(event) =>
                    handleRemoveMeal(
                        event.detail.id
                    )}
            ></rc-day-column>
        {/each}
    </div>
</section>

<style>
    .week-controls {
        display: flex;
        align-items: center;
        gap: 0.35rem;
    }

    .week-controls button {
        display: grid;
        place-items: center;

        min-width: 36px;
        height: 36px;

        padding: 0 0.65rem;

        border: 1px solid #d7d7d3;
        border-radius: 8px;

        background: transparent;
        color: var(--title-color);

        font: inherit;
        font-size: 0.8rem;
        font-weight: 600;

        cursor: pointer;
    }

    .week-controls button:hover {
        border-color: var(--accent);
        background: #f5f5f3;
    }

    .week-controls
        .material-symbols-outlined {
        font-size: 1.1rem;
    }

    .week-heading {
        display: flex;
        align-items: baseline;
        justify-content: space-between;

        gap: 1rem;

        margin-bottom: 1rem;
    }

    .week-heading h2 {
        margin: 0;

        color: var(--title-color);

        font-size: 1.15rem;
        font-weight: 600;
    }

    .week-heading span {
        color: var(--muted-color);
        font-size: 0.8rem;
    }

    .planner-grid {
        display: grid;
        grid-template-columns: repeat(
            auto-fit,
            minmax(200px, 1fr)
        );
        gap: 0.75rem;
    }

    @media (max-width: 650px) {
        .page-header {
            align-items: flex-start;
            flex-direction: column;
        }

        .week-controls {
            width: 100%;
        }

        .week-controls button {
            flex: 1;
        }

        .week-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 0.25rem;
        }
    }
</style>
