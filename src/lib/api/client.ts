import { PUBLIC_API_URL } from "$env/static/public";
import { type ApiResponse } from "../types/api.js";

export class ApiError extends Error {
	constructor(
		public status: number,
		override message: string,
		public errors?: Record<string, string[]>
	) {
		super(message);
		this.name = "ApiError";
	}
}

interface RequestOptions extends RequestInit {
	params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
	private baseUrl: string;

	constructor() {
		// Ensure it trims trailing slash
		this.baseUrl = PUBLIC_API_URL.replace(/\/$/, "");
	}

	public getToken(): string | null {
		if (typeof window !== "undefined") {
			return localStorage.getItem("auth_token");
		}
		return null;
	}

	public setToken(token: string | null): void {
		if (typeof window !== "undefined") {
			if (token) {
				localStorage.setItem("auth_token", token);
			} else {
				localStorage.removeItem("auth_token");
			}
		}
	}

	public clearToken(): void {
		this.setToken(null);
	}

	/**
	 * Core request wrapper around native fetch
	 */
	public async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
		const url = new URL(`${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`);

		// Append query parameters if present
		if (options.params) {
			Object.entries(options.params).forEach(([key, val]) => {
				if (val !== undefined && val !== null) {
					url.searchParams.append(key, String(val));
				}
			});
		}

		const headers = new Headers(options.headers);
		if (!headers.has("Accept")) {
			headers.set("Accept", "application/json");
		}

		// Don't override Content-Type if it is FormData or already set
		if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
			headers.set("Content-Type", "application/json");
		}

		// Inject Bearer Token if available
		const token = this.getToken();
		if (token && !headers.has("Authorization")) {
			headers.set("Authorization", `Bearer ${token}`);
		}

		const fetchOptions: RequestInit = {
			...options,
			headers
		};

		// Parse the body as JSON if it's a plain object
		if (options.body && !(options.body instanceof FormData) && typeof options.body === "object") {
			fetchOptions.body = JSON.stringify(options.body);
		}

		// Perform the fetch request
		const response = await fetch(url.toString(), fetchOptions);

		// Process response
		if (!response.ok) {
			let errorData: { message?: string; errors?: Record<string, string[]> } = {};
			try {
				errorData = await response.json();
			} catch {
				// Response wasn't JSON
			}

			const errorMessage = errorData.message || `API request failed with status ${response.status}`;
			throw new ApiError(response.status, errorMessage, errorData.errors);
		}

		// Handle empty content responses (like 204 No Content)
		if (response.status === 204) {
			return {} as T;
		}

		try {
			const json = await response.json() as ApiResponse<T>;
			// Return only the standardized inner data payload
			return json.data;
		} catch {
			throw new ApiError(response.status, "Failed to parse API response as JSON.");
		}
	}

	public get<T>(path: string, options?: RequestOptions): Promise<T> {
		return this.request<T>(path, { ...options, method: "GET" });
	}

	public post<T>(path: string, body?: any, options?: RequestOptions): Promise<T> {
		return this.request<T>(path, { ...options, method: "POST", body: body as any });
	}

	public put<T>(path: string, body?: any, options?: RequestOptions): Promise<T> {
		return this.request<T>(path, { ...options, method: "PUT", body: body as any });
	}

	public patch<T>(path: string, body?: any, options?: RequestOptions): Promise<T> {
		return this.request<T>(path, { ...options, method: "PATCH", body: body as any });
	}

	public delete<T>(path: string, options?: RequestOptions): Promise<T> {
		return this.request<T>(path, { ...options, method: "DELETE" });
	}
}

export const api = new ApiClient();
