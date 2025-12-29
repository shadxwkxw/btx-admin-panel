import { BASE_URL, FETCH_TIMEOUT } from '@/shared/constants';

const isServer = typeof window === 'undefined';

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout: number = FETCH_TIMEOUT): Promise<Response> {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeout);

	try {
		const response = await fetch(url, {
			...options,
			signal: controller.signal,
		});
		clearTimeout(timeoutId);
		return response;
	} catch (error) {
		clearTimeout(timeoutId);
		throw error;
	}
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
	if (isServer) {
		const headers = {
			'Content-Type': 'application/json',
			...options.headers,
		};

		try {
			const res = await fetchWithTimeout(`${BASE_URL}${endpoint}`, { ...options, headers });
			if (!res.ok) throw new Error('API error');
			return res.json();
		} catch (error) {
			if (error instanceof Error && error.name === 'AbortError') {
				throw new Error('Request timeout');
			}
			throw error;
		}
	} else {
		const method = options.method || 'GET';
		const proxyUrl = `/api/proxy?endpoint=${encodeURIComponent(endpoint)}`;
		
		const fetchOptions: RequestInit = {
			method,
			headers: {
				'Content-Type': 'application/json',
			},
		};

		if (options.body && (method === 'POST' || method === 'PUT')) {
			fetchOptions.body = options.body;
		}

		try {
			const res = await fetch(proxyUrl, fetchOptions);
			if (!res.ok) {
				const errorData = await res.json().catch(() => ({ error: 'API error' }));
				throw new Error(errorData.error || 'API error');
			}
			return res.json();
		} catch (error) {
			throw error;
		}
	}
}

