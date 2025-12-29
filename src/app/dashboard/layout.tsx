'use client'
import { useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import PubIcon from '../../assets/startContent-4.svg';
import CrownIcon from '../../assets/startContent-2.svg';
import UserIcon from '../../assets/startContent-3.svg';
import { useAuthStore } from '@/stores/authStore';
import { usePathname, useRouter } from 'next/navigation';
import { Link, Button } from '@heroui/react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const router = useRouter();
	const { user, logout, setUser } = useAuthStore();

	useEffect(() => {
		const loadUser = async () => {
			try {
				const response = await fetch('/api/auth/me');
				if (response.ok) {
					const userData = await response.json();
					setUser(userData);
				} else {
					router.push('/login');
				}
			} catch (error) {
				console.error('Error loading user:', error);
				router.push('/login');
			}
		};

		if (!user) {
			loadUser();
		}
	}, [router, user, setUser]);

	const mobileLinkClass = (path: string) =>
		`flex flex-col items-center p-2 transition ${
			pathname === path ? 'text-blue-600' : 'text-gray-800'
		}`;

	return (
		<div className="flex min-h-screen">
			<div className="hidden md:block">
				<Sidebar />
			</div>
			<header className="md:hidden fixed top-0 left-0 right-0 bg-white z-10 shadow-sm">
				<div className="flex items-center justify-between px-4 py-3">
					<div className="text-blue-600 font-bold text-2xl">BTX<span className="text-blue-500">•</span></div>
					{user && (
						<Link href="/dashboard/profile" className="no-underline">
							<div className="flex items-center gap-2 cursor-pointer">
								<img
									src={user.image}
									alt="avatar"
									className="w-10 h-10 rounded-full object-cover"
								/>
								<div>
									<p className="text-sm font-medium text-gray-900">
										{user.lastName} {user.firstName?.[0] ?? ''}.
									</p>
									<p className="text-xs text-blue-600">{user.email}</p>
								</div>
								<div className="bg-blue-100 rounded-xl">
									<Button
										variant="flat"
										size="sm"
										onClick={() => {
											logout();
											router.push('/login');
										}}
										className="text-blue-600 p-2"
									>
										<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
											<path strokeLinecap="round" strokeLinejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15" />
										</svg>
									</Button>
								</div>
							</div>
						</Link>
					)}
				</div>
			</header>
			<div className="flex flex-col w-full pt-14 md:pt-0 pb-14 md:pb-0">
				<main className="flex-1">{children}</main>
			</div>
			<nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-10 flex justify-around">
				<Link href="/dashboard/posts" className={mobileLinkClass('/dashboard/posts')}>
					<PubIcon className="w-6 h-6" />
					<span className="text-xs mt-1">Публикации</span>
				</Link>
				<Link href="/dashboard/admins" className={mobileLinkClass('/dashboard/admins')}>
					<CrownIcon className="w-6 h-6" />
					<span className="text-xs mt-1">Администраторы</span>
				</Link>
				<Link href="/dashboard/users" className={mobileLinkClass('/dashboard/users')}>
					<UserIcon className="w-6 h-6" />
					<span className="text-xs mt-1">Пользователи</span>
				</Link>
			</nav>
		</div>
	);
}