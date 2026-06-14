import { api } from "$lib/api/client.js";
import type { User } from "$lib/types/resources.js";
import type { LoginCredentials, RegisterPayload } from "../types/index.js";

export interface AuthResponse {
	token: string;
	user: User;
}

export async function loginRequest(credentials: LoginCredentials): Promise<AuthResponse> {
	return await api.post<AuthResponse>("/api/login", credentials);
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthResponse> {
	return await api.post<AuthResponse>("/api/register", payload);
}

export async function logoutRequest(): Promise<void> {
	await api.post("/api/logout");
}

export async function getUserRequest(): Promise<User> {
	const response = await api.get<{ user: User }>("/api/me");
	return response.user;
}
