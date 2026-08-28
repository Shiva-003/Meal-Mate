import { Component, Element, EventEmitter, Host, Listen, Prop, Event, h } from '@stencil/core';

@Component({
  tag: 'rc-modal',
  styleUrl: 'rc-modal.css',
  shadow: true,
})
export class RcModal {
  @Element() el!: HTMLElement;

  @Prop() open:boolean = false;
  @Prop() modalTitle?: string;

  @Event() close!: EventEmitter<void>;

  @Listen('keydown', {target: 'document'})
  handleDocumentKeyDown(e: KeyboardEvent){
    if (this.open && e.key === 'Escape'){
      this.close.emit();
    }
  }

  // private handleBackdropClick = () => {
  //   this.close.emit();
  // }

  // private handleDialogClick = (e: MouseEvent) => {
  //   e.stopPropagation();
  // }


   private handleBackdropClick = (e: MouseEvent) => {
    // Only close when the actual backdrop is clicked.
    if (e.target === e.currentTarget) {
      this.close.emit();
    }
  };

  private handleCloseClick = () => {
    this.close.emit();
  }

  render() {
    if (!this.open){
      return null
    }

    return (
      <Host>
        <div class="backdrop" onClick={this.handleBackdropClick}>
          {/* <div class="dialog" tabIndex={-1} onClick={this.handleDialogClick}> */}
          <div class="dialog" part="dialog" tabIndex={-1}>
            <div class="header">
              <h2 id='rc-modal-title' class="title">
                {this.modalTitle}
              </h2>
              <button class="close-button" onClick={this.handleCloseClick}>
                <span class="material-symbols-outlined">
                  close
                </span>
              </button>
            </div>

            <div class="content">
              <slot></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
