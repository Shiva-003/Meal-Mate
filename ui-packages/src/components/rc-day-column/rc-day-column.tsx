import {Component, Prop, Event, EventEmitter, h} from '@stencil/core';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner';

export type AddMealEvent = {
  date: string;
  slot: MealSlot;
};

export type RemoveMealEvent = {
  id: string;
};

export type DayMealChip = {
  id: string;
  title: string;
  thumb?: string;
  slot: MealSlot;
};

@Component({
  tag: 'rc-day-column',
  styleUrl: 'rc-day-column.css',
  shadow: true
})
export class RcDayColumn {
  @Prop() dayName!: string;
  @Prop() dayNumber!: number;
  @Prop() date!: string;
  @Prop() isToday: boolean = false;
  @Prop() meals: DayMealChip[] = [];

  @Event() addMeal!: EventEmitter<AddMealEvent>;
  @Event() removeMeal!: EventEmitter<RemoveMealEvent>;

  private handleAddMeal(slot: MealSlot) {
    this.addMeal.emit({
      date: this.date,
      slot
    });
  }

  private handleRemoveMeal(id: string) {
    this.removeMeal.emit({ id });
  }

  private getMealForSlot(slot: MealSlot): DayMealChip | undefined {
    return this.meals.find(
      (meal) => meal.slot === slot
    );
  }

  render() {
    const slots: {
        key: MealSlot;
        label: string;
    }[] = [
        {
            key: 'breakfast',
            label: 'Breakfast'
        },
        {
            key: 'lunch',
            label: 'Lunch'
        },
        {
            key: 'dinner',
            label: 'Dinner'
        }
    ];

    return (
      <article class={{ 'day-column': true, 'today': this.isToday}}>
        <header class="day-header">
          <div class="day-heading">
              <span class="day-name">{this.dayName}</span>

              <strong class="day-number">{this.dayNumber}</strong>
          </div>

          {this.isToday && (
              <span class="today-label">Today</span>
          )}
        </header>

        <div class="meals">
          {slots.map((slot) => {
            const meal = this.getMealForSlot(slot.key);

            return (
              <section
                class={{ 'meal-slot-container': true, 'has-meal': !!meal}}
                key={slot.key}
              >
                <div class="slot-header">
                  <span class="slot-label">{slot.label}</span>
                </div>

                {meal ? (
                  <div class="meal" key={meal.id}>
                    {meal.thumb && (
                      <img src={meal.thumb} alt=""/>
                    )}

                    <div class="meal-content">
                      <strong>{meal.title}</strong>
                    </div>

                    <button
                      type="button"
                      class="remove"
                      aria-label={`Remove ${meal.title} from ${slot.label}`}
                      onClick={() =>
                          this.handleRemoveMeal(
                              meal.id
                          )
                      }
                    >
                      <span class="material-symbols-outlined">
                        close
                      </span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    class="add-meal"
                    onClick={() =>
                        this.handleAddMeal(
                            slot.key
                        )
                    }
                  >
                    <span class="material-symbols-outlined">
                      add
                    </span>

                    Add {slot.label.toLowerCase()}
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </article>
    );
  }
}
