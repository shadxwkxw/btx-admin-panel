'use client'
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@heroui/react';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';

const schema = z.object({
	username: z.string().min(1, 'Обязательно'),
	password: z.string().min(1, 'Обязательно'),
});

type LoginFormData = z.infer<typeof schema>;

export default function Login() {
	const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
		resolver: zodResolver(schema),
	});
	const setToken = useAuthStore((state) => state.setToken);
	const setUser = useAuthStore((state) => state.setUser);
	const router = useRouter();

	const onSubmit = async (data: LoginFormData) => {
		try {
			const loginResponse = await fetch('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(data),
			});

			if (!loginResponse.ok) {
				throw new Error('Login failed');
			}

			const result = await loginResponse.json();
			
			// Получаем данные пользователя
			const meResponse = await fetch('/api/auth/me');
			if (meResponse.ok) {
				const user = await meResponse.json();
				setUser(user);
			}

			setToken(result.token);
			router.push('/dashboard/posts');
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center">
			<div className="block md:hidden absolute top-0 left-0 w-full h-25 bg-white rounded-b-3xl flex items-center justify-center shadow-md">
				<h1 className="text-[#007BFF] font-bold text-5xl">
					ВТХ<span className="text-blue-500">•</span>
				</h1>
			</div>
			<div className="bg-white rounded-2xl shadow-lg w-[565px] p-8 flex flex-col items-center">
				<h1 className="hidden md:block text-[#007BFF] font-bold text-2xl mb-6">
					ВТХ<span className="text-blue-500">•</span>
				</h1>
				<h2 className="text-2xl md:text-4xl font-semibold mb-2 text-center">
					Панель администратора
				</h2>
				<p className="text-sm md:text-base text-gray-600 text-center mb-6">
					Войдите в систему для продолжения
				</p>
				<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full items-center">
					<div className="w-[80%] flex flex-col">
						<label className="mb-2 text-sm text-[#333333]" htmlFor="username">Имя пользователя</label>
						<input
							id="username"
							{...register('username')}
							placeholder="admin@example.com"
							className={`border-2 rounded-xl h-10 px-3 ${
								errors.username ? 'border-red-500' : 'border-[#CCCCCC]'
							}`}
						/>
						{errors.username && <span className="text-red-500 text-sm mt-1">{errors.username.message}</span>}
					</div>
					<div className="w-[80%] flex flex-col">
						<label className="mb-2 text-sm text-[#52525B] font-normal" htmlFor="password">Пароль</label>
						<input
							id="password"
							type="password"
							{...register('password')}
							placeholder="Введите пароль"
							className={`border-2 rounded-xl h-10 px-3 ${
								errors.password ? 'border-red-500' : 'border-[#CCCCCC]'
							}`}
						/>
						{errors.password && <span className="text-red-500 text-sm mt-1">{errors.password.message}</span>}
					</div>

					<Button
						type="submit"
						className="w-[80%] btn-primary rounded-xl h-11 mt-2"
					>
						Войти
					</Button>
				</form>
			</div>
		</div>
	);
}