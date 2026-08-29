# rc-day-column



<!-- Auto Generated Below -->


## Properties

| Property                 | Attribute    | Description | Type            | Default     |
| ------------------------ | ------------ | ----------- | --------------- | ----------- |
| `date` _(required)_      | `date`       |             | `string`        | `undefined` |
| `dayName` _(required)_   | `day-name`   |             | `string`        | `undefined` |
| `dayNumber` _(required)_ | `day-number` |             | `number`        | `undefined` |
| `isToday`                | `is-today`   |             | `boolean`       | `false`     |
| `meals`                  | --           |             | `DayMealChip[]` | `[]`        |


## Events

| Event        | Description | Type                                             |
| ------------ | ----------- | ------------------------------------------------ |
| `addMeal`    |             | `CustomEvent<{ date: string; slot: MealSlot; }>` |
| `removeMeal` |             | `CustomEvent<{ id: string; }>`                   |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
