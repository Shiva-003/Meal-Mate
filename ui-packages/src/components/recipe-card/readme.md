# reciepe-card



<!-- Auto Generated Below -->


## Properties

| Property                 | Attribute     | Description | Type       | Default     |
| ------------------------ | ------------- | ----------- | ---------- | ----------- |
| `cardTitle` _(required)_ | `card-title`  |             | `string`   | `undefined` |
| `cookTime`               | `cook-time`   |             | `number`   | `undefined` |
| `image` _(required)_     | `image`       |             | `string`   | `undefined` |
| `isFavorite`             | `is-favorite` |             | `boolean`  | `false`     |
| `tags`                   | --            |             | `string[]` | `[]`        |


## Events

| Event            | Description | Type                   |
| ---------------- | ----------- | ---------------------- |
| `cardClick`      |             | `CustomEvent<void>`    |
| `favoriteToggle` |             | `CustomEvent<boolean>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Shadow Parts

| Part                  | Description |
| --------------------- | ----------- |
| `"body"`              |             |
| `"card"`              |             |
| `"favorite-button"`   |             |
| `"footer"`            |             |
| `"image"`             |             |
| `"image-placeholder"` |             |
| `"image-wrap"`        |             |
| `"meta"`              |             |
| `"tag"`               |             |
| `"time"`              |             |
| `"title"`             |             |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
