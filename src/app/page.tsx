'use client'
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function HomePage() {
	const router = useRouter();

	useEffect(() => {
		const token = Cookies.get('jwt');
		if (token) {
			router.push('/dashboard/posts');
		} else {
			router.push('/login');
		}
	}, [router]);

	return null;
}
