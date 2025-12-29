'use client';
import { Link, Card, Button } from '@heroui/react';
import { usePathname, useRouter } from 'next/navigation';
import PubIcon from '../assets/startContent-4.svg';
import CrownIcon from '../assets/startContent-2.svg';
import UserIcon from '../assets/startContent-3.svg';
import { useAuthStore } from '@/stores/authStore';

export default function Sidebar() {
	const pathname = usePathname();
	const router = useRouter();
	const { user, logout } = useAuthStore();

	const linkClass = (path: string) =>
		`flex items-center py-2 px-4 rounded-full transition ${
			pathname === path
				? 'bg-blue-100 text-blue-600'
				: 'text-gray-800 hover:bg-gray-100'
		}`;

	const iconClass = 'w-5 h-5 mr-2';

	return (
		<nav className="w-64 bg-white text-gray-800 p-4 flex flex-col justify-between h-full">
			<div>
				<div className="text-blue-600 font-bold text-4xl mb-6 flex justify-center">BTX<span className="text-blue-500">•</span></div>
				<ul>
					<li className="mb-2">
						<Link href="/dashboard/posts" className={linkClass('/dashboard/posts')}>
							<PubIcon className={iconClass} />
							Публикации
						</Link>
					</li>
					<li className="mb-2">
						<Link href="/dashboard/admins" className={linkClass('/dashboard/admins')}>
							<CrownIcon className={iconClass} />
							Администраторы
						</Link>
					</li>
					<li className="mb-2">
						<Link href="/dashboard/users" className={linkClass('/dashboard/users')}>
							<UserIcon className={iconClass} />
							Пользователи
						</Link>
					</li>
				</ul>
			</div>
			{user && (
				<Link href="/dashboard/profile" className="no-underline">
					<Card className="bg-blue-50 mt-8 p-3 rounded-2xl shadow-none cursor-pointer">
						<div className="flex items-center gap-3 mb-2">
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
						</div>
						<Button
							fullWidth
							variant="flat"
							radius="full"
							onClick={(e) => {
								e.preventDefault();
								e.stopPropagation();
								logout();
								router.push('/login');
							}}
							className="bg-blue-100 text-blue-600 font-medium"
						>
							Выход
						</Button>
					</Card>
				</Link>
			)}
		</nav>
	)
}