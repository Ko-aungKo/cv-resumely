export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
	id: string;
	message: string;
	type: ToastType;
	duration?: number;
}

class ErrorStore {
	#toasts = $state<Toast[]>([]);
	#globalAlert = $state<string | null>(null);

	get toasts(): Toast[] {
		return this.#toasts;
	}

	get globalAlert(): string | null {
		return this.#globalAlert;
	}

	/**
	 * Sets a global application-level banner error message
	 */
	public setGlobalAlert(message: string | null): void {
		this.#globalAlert = message;
	}

	/**
	 * Adds a toast notification and auto-removes it after duration
	 */
	public addToast(message: string, type: ToastType = "error", duration = 4000): void {
		const id = crypto.randomUUID();
		const toast: Toast = { id, message, type, duration };

		this.#toasts.push(toast);

		setTimeout(() => {
			this.removeToast(id);
		}, duration);
	}

	/**
	 * Removes a toast notification by ID
	 */
	public removeToast(id: string): void {
		this.#toasts = this.#toasts.filter((t) => t.id !== id);
	}

	/**
	 * Clears all toasts and alerts
	 */
	public clearAll(): void {
		this.#toasts = [];
		this.#globalAlert = null;
	}
}

export const errorStore = new ErrorStore();
