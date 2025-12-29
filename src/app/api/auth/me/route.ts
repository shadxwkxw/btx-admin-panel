import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
	try {
		const cookieStore = await cookies();
		const token = cookieStore.get('jwt')?.value;

		if (!token) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const response = await fetch('https://dummyjson.com/auth/me', {
			headers: {
				'Authorization': `Bearer ${token}`,
			},
		});

		if (!response.ok) {
			return NextResponse.json({ error: 'Failed to fetch user data' }, { status: response.status });
		}

		const user = await response.json();
		return NextResponse.json(user);
	} catch (error) {
		console.error('Error fetching user:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

