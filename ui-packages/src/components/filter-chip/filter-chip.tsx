import { Component, Host, Prop, h } from '@stencil/core';

@Component({
  tag: 'filter-chip',
  styleUrl: 'filter-chip.css',
  shadow: true,
})
export class FilterChip {
  @Prop() name!: string;

  render() {
    return (
      <Host>
        <div class="chip">{this.name}</div>
      </Host>
    );
  }
}
