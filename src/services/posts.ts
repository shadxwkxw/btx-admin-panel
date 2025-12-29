import { apiFetch } from './api';

export async function getPosts({limit = 10, skip = 0, sortBy = 'id', order = 'asc', search = ''}: 
	{limit?: number; skip?: number; sortBy?: string; order?: 'asc' | 'desc'; search?: string;}) {
	let endpoint = '/posts';
	if (search) {
		endpoint = `/posts/search?q=${encodeURIComponent(search)}`;
	} else {
		const params = new URLSearchParams({
			limit: limit.toString(),
			skip: skip.toString(),
			sortBy,
			order
		});
		endpoint += `?${params.toString()}`;
	}
	return apiFetch(endpoint);
}

export async function getPostById(id: string) {
	return apiFetch(`/posts/${id}`);
}

export async function getComments(postId?: string) {
	return apiFetch(`/posts/${postId}/comments`);
}