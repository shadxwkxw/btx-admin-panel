'use client';
import { useEffect, useState } from 'react';
import { Card, Button } from '@heroui/react';
import { useAuthStore } from '@/stores/authStore';
import { getUserById, updateUser } from '@/services/users';
import { User } from '@/types';
import PasswordChangeModal from '@/components/PasswordChangeModal';

export default function ProfilePage() {
	const { user } = useAuthStore();
	const [profileData, setProfileData] = useState<User | null>(null);
	const [formData, setFormData] = useState({
		firstName: '',
		lastName: '',
		birthDate: '',
		email: '',
		role: 'user',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);

	useEffect(() => {
		if (user?.id) {
			getUserById(user.id)
				.then((data) => {
					setProfileData(data);
					setFormData({
						firstName: data.firstName || '',
						lastName: data.lastName || '',
						birthDate: data.birthDate || '',
						email: data.email || '',
						role: data.role || 'user',
					});
				})
				.catch((error) => console.error('Error fetching profile:', error));
		}
	}, [user?.id]);

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const [firstName, ...lastNameParts] = e.target.value.trim().split(' ');
		setFormData((prev) => ({
			...prev,
			firstName: firstName || '',
			lastName: lastNameParts.join(' ') || '',
		}));
	};

	const handleSaveChanges = async () => {
		if (!user?.id) return;
		setIsLoading(true);
		setError(null);
		try {
			await updateUser(user.id, formData);
			setProfileData((prev) => ({ ...prev, ...formData } as User));
			alert('Данные успешно сохранены');
		} catch (error) {
			setError('Ошибка при сохранении данных');
			console.error('Error updating profile:', error);
		} finally {
			setIsLoading(false);
		}
	};

	const formatBirthDate = (birthDate?: string) => {
		if (!birthDate) return 'Не указана';
		try {
			const normalized = birthDate.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/, (_, y, m, d) => {
				return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
			});
			const date = new Date(normalized);
			return isNaN(date.getTime()) ? 'Неверная дата' : date.toLocaleDateString('ru-RU');
		} catch {
			return 'Неверная дата';
		}
	};

	const calculateAge = (birthDate?: string) => {
		if (!birthDate) return null;
		try {
			const normalized = birthDate.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/, (_, y, m, d) => {
				return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
			});
			const birth = new Date(normalized);
			if (isNaN(birth.getTime())) return null;

			const today = new Date();
			let age = today.getFullYear() - birth.getFullYear();
			const monthDiff = today.getMonth() - birth.getMonth();
			if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
				age--;
			}
			return age >= 0 ? age : null;
		} catch {
			return null;
		}
	};

	if (!profileData) return <div className="text-center py-10 text-gray-500">Загрузка...</div>;

	return (
		<div className="max-w-6xl mx-auto md:px-6 py-10">
			<PasswordChangeModal 
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSave={async (newPassword) => {
					if (!user?.id) return;
					setIsLoading(true);
					setError(null);
					try {
						await updateUser(user.id, { password: newPassword });
						alert('Пароль успешно изменен');
					} catch (error) {
						setError('Ошибка при изменении пароля');
						console.error('Error updating password:', error);
					} finally {
						setIsLoading(false);
						setIsModalOpen(false);
					}
				}} 
			/>
			<Card className="p-8 md:rounded-3xl md:shadow-sm bg-[#E6F1FE] md:bg-white">
				<div className="flex flex-col md:flex-row md:justify-between md:mr-4">
					<div className="flex flex-col md:flex-row">
						<img
							src={profileData.image}
							alt="avatar"
							className="w-[80px] h-[80px] md:w-[160px] md:h-[160px] rounded-full object-cover border border-gray-200 self-center md:self-auto"
						/>
						<div className="flex flex-col mt-4 md:mt-0 md:ml-10 md:justify-center text-center md:text-left items-center md:items-start">
							<p
								className={`
									inline-block px-3 py-1 text-sm font-medium rounded-full w-fit mb-2
									${profileData.role === 'admin' || profileData.role === 'moderator'
										? 'bg-[#F5A524]'
										: 'bg-gray-100'}
								`}
							>
								{profileData.role === 'admin'
									? 'Администратор'
									: profileData.role === 'moderator'
									? 'Модератор'
									: 'Пользователь'}
							</p>
							<h2 className="text-2xl font-semibold text-gray-900 mt-2">
								{profileData.firstName} {profileData.lastName}
							</h2>
							<p className="text-blue-500 text-lg font-normal mb-1">{profileData.email}</p>
							<p className="text-gray-900">
								{formatBirthDate(profileData.birthDate)}
								{calculateAge(profileData.birthDate) !== null && (
									<span style={{ color: '#52525B' }}>
										{' '}
										({calculateAge(profileData.birthDate)} лет)
									</span>
								)}
							</p>
						</div>
					</div>
					<div className="mt-4 md:mt-0 text-center md:text-left">
						<p className="cursor-pointer text-blue-600 font-medium" onClick={() => setIsModalOpen(true)}>
							Изменить пароль
						</p>
					</div>
				</div>
			</Card>
			<Card className="p-8 rounded-3xl shadow-sm bg-white mt-10">
				<h2 className="text-2xl font-semibold text-gray-900 mb-6">Личные данные</h2>
				{error && <p className="text-red-500 mb-4">{error}</p>}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div>
						<label className="block text-sm text-gray-500 mb-1">ФИО</label>
						<input
							type="text"
							name="fullName"
							value={`${formData.firstName} ${formData.lastName}`.trim()}
							onChange={handleNameChange}
							className="w-full p-2 border-2 rounded-lg border-gray-200"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-500 mb-1">Дата рождения</label>
						<input
							type="date"
							name="birthDate"
							value={formData.birthDate}
							onChange={handleInputChange}
							className="w-full p-2 border-2 rounded-lg border-gray-200"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-500 mb-1">Email</label>
						<input
							type="email"
							name="email"
							value={formData.email}
							onChange={handleInputChange}
							className="w-full p-2 border-2 rounded-lg border-gray-200"
						/>
					</div>
					<div>
						<label className="block text-sm text-gray-500 mb-1">Роль</label>
						<div className="relative">
							<select
								name="role"
								value={formData.role}
								onChange={handleInputChange}
								className="
									w-full p-2 border-2 border-gray-200 rounded-lg appearance-none
									bg-white text-gray-900
									focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
									pr-10
								"
							>
								<option value="admin">Администратор</option>
								<option value="moderator">Модератор</option>
								<option value="user">Пользователь</option>
							</select>
							<svg
								className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								viewBox="0 0 24 24"
							>
								<path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
							</svg>
						</div>
					</div>
				</div>
				<div className="mt-6 flex justify-start">
					<Button
						variant="flat"
						className="px-6 py-2 flex-1 md:flex-none rounded-xl font-medium btn-default transition-colors"
						onPress={handleSaveChanges}
						isDisabled={isLoading}
					>
						{isLoading ? 'Сохранение...' : 'Сохранить изменения'}
					</Button>
				</div>
			</Card>
		</div>
	);
}