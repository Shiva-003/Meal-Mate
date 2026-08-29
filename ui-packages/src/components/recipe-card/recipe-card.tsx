import { Component, Host, Prop, Event, EventEmitter, h } from '@stencil/core';

@Component({
  tag: 'recipe-card',
  styleUrl: 'recipe-card.css',
  shadow: true,
})
export class RecipeCard {
  @Prop() cardTitle!: string;
  @Prop() image!:string;
  @Prop() isFavorite: boolean = false;
  @Prop() area: string = '';
  @Prop() country: string = '';

  @Event() favoriteToggle!: EventEmitter<boolean>;
  @Event() cardClick!: EventEmitter<void>;

  private handleFavoriteClick = (e: MouseEvent) => {
    e.stopPropagation();
    this.favoriteToggle.emit(!this.isFavorite);
  };

  private handleCardClick = (e: MouseEvent) => {
    const path = e.composedPath();

    const clickedFooter = path.some(
      (element) =>
        element instanceof HTMLElement &&
        element.classList.contains('footer')
    );

    if (clickedFooter) {
      return;
    }

    this.cardClick.emit();
  };

  render() {

    return (
      <Host>
        <article
          class="card"
          part="card"
          onClick={this.handleCardClick}
        >
          <div class="image-wrap" part="image-wrap">
            {this.image ? (
              <img
                class="image"
                part="image"
                src={this.image}
                alt={this.cardTitle}
                loading="lazy"
              />
            ) : (
              <div
                class="image-placeholder"
                part="image-placeholder"
              ></div>
            )}

            <button
              class={{
                'favorite-button': true,
                'active': this.isFavorite,
              }}
              part="favorite-button"
              type="button"
              onClick={this.handleFavoriteClick}
            >
              <span class="material-symbols-outlined">
                favorite
              </span>
            </button>
          </div>

          <div class="body" part="body">
            <h3 class="title" part="title">
              {this.cardTitle}
            </h3>

            {this.area && (
              <div class="meta" part="meta">
                <span class="area">
                  {this.area}
                </span>
              </div>
            )}

            {this.country && (
              <div class="meta" part="meta">
                <span class="country">
                  {this.country}
                </span>
              </div>
            )}

            <div class="footer" part="footer">
              <slot></slot>
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
