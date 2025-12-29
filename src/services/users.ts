import { User } from "@/types";
import { apiFetch } from './api';

export async function getUsers(params: string | { search?: string, skip?: number, limit?: number, roles?: string[] }, mode: 'all' | 'admins' = 'all') {
	if (mode === 'all') {
		let search = '', skip = 0, limit = 10;
		if (typeof params === 'string') {
			const p = new URLSearchParams(params);
			if (p.get('q')) search = p.get('q') ?? '';
			skip = parseInt(p.get('skip') ?? '0');
			limit = parseInt(p.get('limit') ?? '10');
		}
		if (typeof params === 'object') {
			search = params.search || '';
			skip = params.skip ?? 0;
			limit = params.limit ?? 10;
		}
		if (search) {
			const res = await apiFetch(`/users/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`);
			return { users: res.users || [], total: res.total || 0 };
		} else {
			const res = await apiFetch(`/users?limit=${limit}&skip=${skip}`);
			return { users: res.users || [], total: res.total || 0 };
		}
	}

	if (mode === 'admins') {
		let search = '', skip = 0, limit = 10;
		if (typeof params === 'string') {
			const p = new URLSearchParams(params);
			if (p.get('q')) search = p.get('q') ?? '';
			skip = parseInt(p.get('skip') ?? '0');
			limit = parseInt(p.get('limit') ?? '10');
		}
		if (typeof params === 'object') {
			search = params.search || '';
			skip = params.skip ?? 0;
			limit = params.limit ?? 10;
		}
		const [admins, moderators] = await Promise.all([
			apiFetch('/users/filter?key=role&value=admin'),
			apiFetch('/users/filter?key=role&value=moderator')
		]);
		let all = [...(admins.users || []), ...(moderators.users || [])];
		if (search) {
			const q = search.toLowerCase();
			all = all.filter((user: User) => {
				const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
				const email = (user.email || '').toLowerCase();
				return fullName.includes(q) || email.includes(q);
			});
		}
		const total = all.length;
		const users = all.slice(skip, skip + limit);
		return { users, total };
	}
}

export async function addUser(body: object) {
	return apiFetch('/users/add', { method: 'POST', body: JSON.stringify(body) });
}

export async function updateUser(id: string, body: object) {
	return apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteUser(id: string) {
	return apiFetch(`/users/${id}`, { method: 'DELETE' });
}

export async function getUserById(id: string) {
	return apiFetch(`/users/${id}`);
}

