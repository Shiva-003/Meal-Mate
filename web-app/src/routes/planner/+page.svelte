<script lang="ts">
    import { mealPlan } from '$lib/store/mealPlan.svelte';
    import { mealPlanPicker } from '$lib/store/mealPlanPicker.svelte';

    import { getWeekDays, formatWeekRange } from '$lib/utils/week';
    import MealPlanPickerModal from '$lib/components/MealPlanPickerModal.svelte';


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

<!-- Meal Picker planner modal -->
{#if mealPlanPicker.isOpen}
    <rc-modal
        open={mealPlanPicker.isOpen}
        modalTitle="Meal Planner"
        onclose={mealPlanPicker.close}
    >
        <MealPlanPickerModal></MealPlanPickerModal>
    </rc-modal>
{/if}


<section
    class="planner"
    aria-labelledby="planner-title"
>
    <header class="page-header">
        <div>
            <p class="eyebrow">
                Weekly planning
            </p>

            <h1 id="planner-title">
                Meal Planner
            </h1>

            <p class="description">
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
    .planner {
        width: 100%;
		max-width: 1040px;
		margin-inline: auto;
		padding-block: clamp(1.5rem, 4vw, 3rem);
    }

    .page-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;

        gap: 1.5rem;
        margin-bottom: 2rem;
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
        font-size: clamp(2rem, 5vw, 3.25rem );
        line-height: 1.05;
        letter-spacing: -0.04em;
    }

    .description {
        margin: 0.75rem 0 0;
        color: var(--muted-color);
        font-size: 1rem;
        line-height: 1.6;
    }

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
