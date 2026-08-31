import { Component, Host, Prop, h } from '@stencil/core';

@Component({
  tag: 'filter-chip',
  styleUrl: 'filter-chip.css',
  shadow: true,
})
export class FilterChip {
  @Prop() name!: string;
  @Prop() active: boolean = false;

  render() {
    return (
      <Host>
        <div class={{ chip: true, active: this.active }} part="chip">{this.name}</div>
      </Host>
    );
  }
}
