import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
	const token = request.cookies.get('jwt')?.value;
	const { pathname } = request.nextUrl;

	if (pathname === '/login' && token) {
		return NextResponse.redirect(new URL('/dashboard/posts', request.url));
	}

	if (pathname !== '/login' && !token) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	return NextResponse.next();
}