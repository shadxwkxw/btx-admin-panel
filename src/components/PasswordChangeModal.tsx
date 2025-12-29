'use client';
import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from '@heroui/react';
import { updateUser } from '@/services/users';
import { useAuthStore } from '@/stores/authStore';

interface PasswordChangeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (currentPassword: string, newPassword: string) => Promise<void>;
}

export default function PasswordChangeModal({ isOpen, onClose }: PasswordChangeModalProps) {
	const { user } = useAuthStore();
	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSave = async () => {
		if (!user?.id) return;

		if (newPassword.length < 8) {
			setError('Новый пароль должен содержать минимум 8 символов');
			return;
		}

		if (newPassword === currentPassword) {
			setError('Новый пароль не должен совпадать с текущим');
			return;
		}

		setError(null);
		setLoading(true);

		try {
			await updateUser(user.id, { currentPassword, password: newPassword });
			alert('Пароль успешно изменен');
			setCurrentPassword('');
			setNewPassword('');
			onClose();
		} catch (err) {
			console.error('Ошибка при изменении пароля:', err);
			setError('Ошибка при изменении пароля');
		} finally {
			setLoading(false);
		}
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
			<div className="bg-white p-6 rounded-3xl shadow-lg w-96">
				<div className="relative flex flex-row justify-center mb-10 pt-5">
					<h2 className="text-2xl font-semibold mt-3">Изменение пароля</h2>
					<Button
						onClick={onClose}
						className="absolute -top-3 -right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
					>
						<XMarkIcon className="h-6 w-6 cursor-pointer" />
					</Button>
				</div>

				{error && <p className="text-red-500 mb-4 text-center">{error}</p>}

				<div className="mb-4">
					<label className="block text-xs font-normal text-gray-700 mb-2">Текущий пароль</label>
					<input
						type="password"
						value={currentPassword}
						onChange={(e) => setCurrentPassword(e.target.value)}
						className="mt-1 block w-full border border-gray-300 rounded-md p-2"
						placeholder="Введите текущий пароль"
						required
					/>
				</div>

				<div className="mb-4">
					<label className="block text-xs font-normal text-gray-700 mb-2">Новый пароль</label>
					<input
						type="password"
						value={newPassword}
						onChange={(e) => setNewPassword(e.target.value)}
						className="mt-1 block w-full border border-gray-300 rounded-md p-2"
						placeholder="Введите новый пароль"
						required
					/>
				</div>

				<div className="mt-6 flex gap-4">
					<Button
						onClick={onClose}
						className="flex-1 px-4 py-2 rounded-xl btn-default cursor-pointer"
					>
						Отмена
					</Button>
					<Button
						onPress={handleSave}
						disabled={loading}
						className="flex-1 px-4 py-2 rounded-xl btn-primary disabled:opacity-50 cursor-pointer"
					>
						{loading ? 'Сохранение...' : 'Сохранить'}
					</Button>
				</div>
			</div>
		</div>
	);
}
