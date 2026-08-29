import type { Toast, ToastType } from '$lib/types/toast';
import { SvelteMap } from 'svelte/reactivity';

const DEFAULT_DURATION = 3000;
const ERROR_DURATION = 5000;

let toasts = $state<Toast[]>([]);

const timers = new SvelteMap<
	string,
	ReturnType<typeof setTimeout>
>();

function createId(): string {
	return `${Date.now()}-${Math.random()
		.toString(36)
		.slice(2, 9)}`;
}

function getDuration(type: ToastType): number {
	return type === 'error'
		? ERROR_DURATION
		: DEFAULT_DURATION;
}

function removeTimer(id: string) {
	const timer = timers.get(id);

	if (!timer) {
		return;
	}

	clearTimeout(timer);
	timers.delete(id);
}

function dismiss(id: string) {
	removeTimer(id);

	toasts = toasts.filter(
		(toast) => toast.id !== id
	);
}

function show(
	message: string,
	type: ToastType = 'info',
	duration = getDuration(type)
) {
	const id = createId();

	const toast: Toast = {
		id,
		message,
		type,
		duration
	};

	toasts = [...toasts, toast];

	const timer = setTimeout(() => {
		dismiss(id);
	}, duration);

	timers.set(id, timer);
}

function success(
	message: string,
	duration = DEFAULT_DURATION
) {
	show(message, 'success', duration);
}

function error(
	message: string,
	duration = ERROR_DURATION
) {
	show(message, 'error', duration);
}

function info(
	message: string,
	duration = DEFAULT_DURATION
) {
	show(message, 'info', duration);
}

function clear() {
	for (const timer of timers.values()) {
		clearTimeout(timer);
	}

	timers.clear();
	toasts = [];
}

export const toastStore = {
	get items() {
		return toasts;
	},

	get count() {
		return toasts.length;
	},

	show,
	success,
	error,
	info,
	dismiss,
	clear
};