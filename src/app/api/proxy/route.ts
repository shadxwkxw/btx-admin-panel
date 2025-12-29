import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { BASE_URL, FETCH_TIMEOUT } from '@/shared/constants';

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

export async function GET(request: NextRequest) {
	try {
		const searchParams = request.nextUrl.searchParams;
		const endpoint = searchParams.get('endpoint');
		
		if (!endpoint) {
			return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 });
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('jwt')?.value;
		
		const headers: HeadersInit = {
			'Content-Type': 'application/json',
		};
		
		if (token) {
			headers['Authorization'] = `Bearer ${token}`;
		}

		const url = `${BASE_URL}${endpoint}`;
		const response = await fetchWithTimeout(url, {
			method: 'GET',
			headers,
		});

		if (!response.ok) {
			return NextResponse.json({ error: 'API error' }, { status: response.status });
		}

		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		console.error('Proxy error:', error);
		if (error instanceof Error && error.name === 'AbortError') {
			return NextResponse.json({ error: 'Request timeout' }, { status: 504 });
		}
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	try {
		const searchParams = request.nextUrl.searchParams;
		const endpoint = searchParams.get('endpoint');
		
		if (!endpoint) {
			return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 });
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('jwt')?.value;
		
		const headers: HeadersInit = {
			'Content-Type': 'application/json',
		};
		
		if (token) {
			headers['Authorization'] = `Bearer ${token}`;
		}

		const body = await request.json();
		const url = `${BASE_URL}${endpoint}`;
		
		const response = await fetchWithTimeout(url, {
			method: 'POST',
			headers,
			body: JSON.stringify(body),
		});

		if (!response.ok) {
			return NextResponse.json({ error: 'API error' }, { status: response.status });
		}

		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		console.error('Proxy error:', error);
		if (error instanceof Error && error.name === 'AbortError') {
			return NextResponse.json({ error: 'Request timeout' }, { status: 504 });
		}
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function PUT(request: NextRequest) {
	try {
		const searchParams = request.nextUrl.searchParams;
		const endpoint = searchParams.get('endpoint');
		
		if (!endpoint) {
			return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 });
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('jwt')?.value;
		
		const headers: HeadersInit = {
			'Content-Type': 'application/json',
		};
		
		if (token) {
			headers['Authorization'] = `Bearer ${token}`;
		}

		const body = await request.json();
		const url = `${BASE_URL}${endpoint}`;
		
		const response = await fetchWithTimeout(url, {
			method: 'PUT',
			headers,
			body: JSON.stringify(body),
		});

		if (!response.ok) {
			return NextResponse.json({ error: 'API error' }, { status: response.status });
		}

		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		console.error('Proxy error:', error);
		if (error instanceof Error && error.name === 'AbortError') {
			return NextResponse.json({ error: 'Request timeout' }, { status: 504 });
		}
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

export async function DELETE(request: NextRequest) {
	try {
		const searchParams = request.nextUrl.searchParams;
		const endpoint = searchParams.get('endpoint');
		
		if (!endpoint) {
			return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 });
		}

		// Получаем токен из httpOnly cookie
		const cookieStore = await cookies();
		const token = cookieStore.get('jwt')?.value;
		
		const headers: HeadersInit = {
			'Content-Type': 'application/json',
		};
		
		if (token) {
			headers['Authorization'] = `Bearer ${token}`;
		}

		const url = `${BASE_URL}${endpoint}`;
		
		const response = await fetchWithTimeout(url, {
			method: 'DELETE',
			headers,
		});

		if (!response.ok) {
			return NextResponse.json({ error: 'API error' }, { status: response.status });
		}

		const data = await response.json();
		return NextResponse.json(data);
	} catch (error) {
		console.error('Proxy error:', error);
		if (error instanceof Error && error.name === 'AbortError') {
			return NextResponse.json({ error: 'Request timeout' }, { status: 504 });
		}
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

