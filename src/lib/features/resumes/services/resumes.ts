import { api } from "$lib/api/client.js";
import type { Resume } from "$lib/types/resources.js";
import type { CreateResumePayload, UpdateResumePayload } from "../types/index.js";

export async function fetchResumesRequest(): Promise<Resume[]> {
	return await api.get<Resume[]>("/api/resumes");
}

export async function fetchResumeByIdRequest(id: string): Promise<Resume> {
	return await api.get<Resume>(`/api/resumes/${id}`);
}

export async function createResumeRequest(payload: CreateResumePayload): Promise<Resume> {
	return await api.post<Resume>("/api/resumes", payload);
}

export async function updateResumeRequest(id: string, payload: UpdateResumePayload): Promise<Resume> {
	return await api.put<Resume>(`/api/resumes/${id}`, payload);
}

export async function deleteResumeRequest(id: string): Promise<void> {
	await api.delete(`/api/resumes/${id}`);
}

export async function duplicateResumeRequest(id: string): Promise<Resume> {
	return await api.post<Resume>(`/api/resumes/${id}/duplicate`);
}
