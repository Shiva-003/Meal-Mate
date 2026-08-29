import { Component, Event, EventEmitter, Prop, h } from '@stencil/core';

@Component({
  tag: 'search-bar',
  styleUrl: 'search-bar.css',
  shadow: true,
})
export class SearchBar {
  @Prop() placeholder: string = 'Search recipes...';
  @Prop() disabled: boolean = false;

  @Event() valueChange!: EventEmitter<string>;
  @Event() clear!: EventEmitter<void>;

  private inputElement?: HTMLInputElement;
  private clearButtonElement?: HTMLButtonElement;

  private handleInput = (event: InputEvent) => {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    if (this.clearButtonElement) {
      this.clearButtonElement.hidden = value.length === 0;
    }

    this.valueChange.emit(value);

    if (value.length === 0) {
      this.clear.emit();
    }
  };

  private handleClear = () => {
    if (!this.inputElement) {
      return;
    }

    this.inputElement.value = '';

    if (this.clearButtonElement) {
      this.clearButtonElement.hidden = true;
    }

    this.inputElement.focus();

    this.valueChange.emit('');
    this.clear.emit();
  };

  render() {
    return (
      <div class="search-bar">
        <span class="search-icon" aria-hidden="true">
          <span class="material-symbols-outlined">
            search
          </span>
        </span>

        <input
          ref={(element) => (this.inputElement = element)}
          type="search"
          placeholder={this.placeholder}
          disabled={this.disabled}
          aria-label="Search recipes"
          onInput={this.handleInput}
        />

        <button
          ref={(element) => (this.clearButtonElement = element)}
          type="button"
          class="clear-button"
          aria-label="Clear search"
          hidden
          disabled={this.disabled}
          onClick={this.handleClear}
        >
          <span class="material-symbols-outlined">
            close
          </span>
        </button>
      </div>
    );
  }
}