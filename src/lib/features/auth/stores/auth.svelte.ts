import type { User } from "$lib/types/resources.js";
import { api } from "$lib/api/client.js";
import {
	getUserRequest,
	loginRequest,
	logoutRequest,
	registerRequest
} from "../services/auth.js";

class AuthStore {
	#user = $state<User | null>(null);
	#isLoading = $state<boolean>(true);
	#isInitialized = $state<boolean>(false);

	get user(): User | null {
		return this.#user;
	}

	get isLoading(): boolean {
		return this.#isLoading;
	}

	get isInitialized(): boolean {
		return this.#isInitialized;
	}

	get isAuthenticated(): boolean {
		return this.#user !== null;
	}

	/**
	 * Restores session status on app boot
	 */
	public async checkSession(): Promise<void> {
		this.#isLoading = true;
		try {
			if (api.getToken()) {
				const user = await getUserRequest();
				this.#user = user;
			} else {
				this.#user = null;
			}
		} catch {
			// Fail silently for guests and clear invalid token
			api.clearToken();
			this.#user = null;
		} finally {
			this.#isLoading = false;
			this.#isInitialized = true;
		}
	}

	/**
	 * Performs login flow
	 */
	public async login(credentials: Parameters<typeof loginRequest>[0]): Promise<void> {
		this.#isLoading = true;
		try {
			const response = await loginRequest(credentials);
			api.setToken(response.token);
			this.#user = response.user;
			this.#isInitialized = true;
		} catch (error) {
			api.clearToken();
			this.#user = null;
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	/**
	 * Performs registration flow
	 */
	public async register(payload: Parameters<typeof registerRequest>[0]): Promise<void> {
		this.#isLoading = true;
		try {
			const response = await registerRequest(payload);
			api.setToken(response.token);
			this.#user = response.user;
			this.#isInitialized = true;
		} catch (error) {
			api.clearToken();
			this.#user = null;
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	/**
	 * Logs out the user and clears state
	 */
	public async logout(): Promise<void> {
		this.#isLoading = true;
		try {
			await logoutRequest();
		} catch (error) {
			console.error("Logout request failed:", error);
		} finally {
			api.clearToken();
			this.#user = null;
			this.#isLoading = false;
		}
	}

	/**
	 * Explicitly sets the authenticated user (for server-side or immediate updates)
	 */
	public setUser(user: User | null): void {
		this.#user = user;
		this.#isInitialized = true;
		this.#isLoading = false;
	}
}

// Single shared instance across the application
export const authStore = new AuthStore();
