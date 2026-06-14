export interface ApiResponse<T = unknown> {
	message: string;
	data: T;
}

export interface ApiValidationError {
	message: string;
	errors: Record<string, string[]>;
}

export interface PaginatedData<T> {
	data: T[];
	links: {
		first: string | null;
		last: string | null;
		prev: string | null;
		next: string | null;
	};
	meta: {
		current_page: number;
		from: number | null;
		last_page: number;
		path: string;
		per_page: number;
		to: number | null;
		total: number;
	};
}

export type PaginatedResponse<T> = ApiResponse<PaginatedData<T>>;
