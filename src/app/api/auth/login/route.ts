import { NextRequest, NextResponse } from 'next/server';
import { login } from '@/services/auth';

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { username, password } = body;

		if (!username || !password) {
			return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
		}

		const loginResponse = await login(username, password);
		const token = loginResponse.accessToken || loginResponse.token;

		if (!token) {
			return NextResponse.json({ error: 'Failed to get token' }, { status: 401 });
		}

		let user;
		try {
			const meResponse = await fetch(`https://dummyjson.com/auth/me`, {
				headers: {
					'Authorization': `Bearer ${token}`,
				},
			});
			user = await meResponse.json();
		} catch (error) {
			console.error('Error fetching user data:', error);
		}

		const response = NextResponse.json({ 
			success: true, 
			user: user || loginResponse,
			token 
		});

		response.cookies.set('jwt', token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			maxAge: 60 * 60 * 24, // 24 часа
			path: '/',
		});

		return response;
	} catch (error) {
		console.error('Login error:', error);
		return NextResponse.json({ error: 'Login failed' }, { status: 401 });
	}
}

