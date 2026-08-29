import {
	Component,
	Event,
	EventEmitter,
	Prop,
	h
} from '@stencil/core';

export type ToastType =
	| 'success'
	| 'error'
	| 'info';

export interface Toast {
	id: string;
	message: string;
	type: ToastType;
	duration: number;
}

@Component({
	tag: 'toast-container',
	styleUrl: 'toast-container.css',
	shadow: true
})
export class ToastContainer {
	@Prop() toasts: Toast[] = [];

	@Event()
	toastDismiss!: EventEmitter<string>;

	private handleDismiss = (id: string) => {
		this.toastDismiss.emit(id);
	};

	private getIcon(type: ToastType): string {
		switch (type) {
			case 'success':
				return 'check_circle';

			case 'error':
				return 'error';

			default:
				return 'info';
		}
	}

	render() {
		return (
			<div
				class="toast-container"
				aria-live="polite"
				aria-atomic="false"
			>
				{this.toasts.map((toast) => (
					<div
						class={`toast toast-${toast.type}`}
						role={
							toast.type === 'error'
								? 'alert'
								: 'status'
						}
						key={toast.id}
					>
						<div
							class="toast-icon"
							aria-hidden="true"
						>
							<span class="material-symbols-outlined">
								{this.getIcon(toast.type)}
							</span>
						</div>

						<p class="toast-message">
							{toast.message}
						</p>

						<button
							type="button"
							class="toast-dismiss"
							aria-label="Dismiss notification"
							onClick={() =>
								this.handleDismiss(
									toast.id
								)
							}
						>
							<span
								class="material-symbols-outlined"
								aria-hidden="true"
							>
								close
							</span>
						</button>
					</div>
				))}
			</div>
		);
	}
}