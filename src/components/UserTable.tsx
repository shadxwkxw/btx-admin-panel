'use client'
import { useEffect, useState, useMemo } from 'react';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, SelectItem, Select } from '@heroui/react';
import type { User } from '@/types';
import PaginationBar from './PaginationBar';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { getUsers, updateUser, deleteUser } from '@/services/users';
import { debounce } from '@/utils/debounce';

interface Props {
	initialData: {
		users: User[];
		total: number;
	};
	filterType?: 'all' | 'admins';
}

export default function UserTable({ initialData, filterType = 'all' }: Props) {
	const [users, setUsers] = useState<User[]>(initialData.users);
	const [total, setTotal] = useState<number>(initialData.total);
	const [page, setPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [search, setSearch] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [birthDate, setBirthDate] = useState('');
	const [role, setRole] = useState<'user' | 'admin' | 'moderator'>('user');
	const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
	const [showNotif, setShowNotif] = useState(false);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
	const [userToDelete, setUserToDelete] = useState<User | null>(null)
	const [deleting, setDeleting] = useState(false)
	const [loading, setLoading] = useState(false);

	const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
		setNotification({ message, type });
		setShowNotif(true);
		setTimeout(() => setShowNotif(false), 2500);
		setTimeout(() => setNotification(null), 3000);
	};

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
		setPage(1);
	};

	useEffect(() => {
		const debounced = debounce((value: string) => {
			setDebouncedSearch(value);
		}, 500);

		debounced(search);
	}, [search]);

	const handleRowsPerPageChange = (value: number) => {
		setRowsPerPage(value);
		setPage(1)
	};

	const formatBirthDate = (birthDate: string | undefined) => {
		if (!birthDate) return 'Не указана';
		
		try {
			const normalizedDate = birthDate.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/, (match, year, month, day) => {
				return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
			});
			const date = new Date(normalizedDate);
			if (isNaN(date.getTime())) return 'Неверная дата';
			const ageDifMs = Date.now() - date.getTime();
			const ageDate = new Date(ageDifMs);
			const age = Math.abs(ageDate.getUTCFullYear() - 1970);
			return `${date.toLocaleDateString('ru-RU')} (${age} лет)`;
		} catch (error) {
			return 'Неверная дата';
		}
	};

	const openModal = (user: User) => {
		setSelectedUser(user);
		setName(`${user.firstName} ${user.lastName}`);
		setEmail(user.email);
		setBirthDate(user.birthDate || '');
		setRole(user.role || 'user');
		setIsModalOpen(true);
	};

	const closeModal = () => {
		setIsModalOpen(false);
		setSelectedUser(null);
	};

	const openDeleteModal = (user: User) => {
		setUserToDelete(user)
		setIsDeleteModalOpen(true)
	}

	const closeDeleteModal = () => {
		setUserToDelete(null)
		setIsDeleteModalOpen(false)
	}

	const handleDeleteUser = async () => {
		if (!userToDelete) return
		try {
			setDeleting(true)
			await deleteUser(userToDelete.id)
			setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id))
			closeDeleteModal()
			showNotification('Пользователь успешно удалён', 'success')
		} catch (error) {
			console.error(error);
			showNotification('Ошибка при удалении пользователя', 'error')
		}
	}

	const handleSaveChanges = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedUser) return;

		const [firstName, lastName, ...rest] = name.split(' ');
		const fullLastName = [lastName, ...rest].join(' ');

		const body = {
			firstName,
			lastName: fullLastName,
			email,
			birthDate,
			role
		};

		try {
			await updateUser(selectedUser.id, body);
			setUsers((prev) => prev.map((u) => u.id === selectedUser.id ? { ...u, ...body } : u));
			closeModal();
			showNotification('Профиль успешно обновлен', 'success');
		} catch (error) {
			console.error(error);
			showNotification('Ошибка при сохранении изменений', 'error');
		}
	};

	useEffect(() => {
		const fetchUsers = async () => {
			setLoading(true);
			try {
				if (filterType === 'admins') {
					const params = {
						search: debouncedSearch,
						limit: rowsPerPage,
						skip: (page - 1) * rowsPerPage
					};
					const data = await getUsers(params, 'admins');
					setUsers((data && data.users) || []);
					setTotal((data && data.total) || 0);
				} else {
					const params = {
						search: debouncedSearch,
						limit: rowsPerPage,
						skip: (page - 1) * rowsPerPage
					};
					const data = await getUsers(params, 'all');
					setUsers((data && data.users) || []);
					setTotal((data && data.total) || 0);
				}
			} catch (error) {
				console.error('Ошибка загрузки пользователей:', error)
				setUsers([]);
				setTotal(0);
			} finally {
				setLoading(false);
			}
		}
		fetchUsers()
	}, [page, rowsPerPage, debouncedSearch, filterType])

	return (
		<div className="flex flex-col gap-4">
			<Input
				placeholder={
					filterType === "admins"
					? "Поиск по администраторам"
					: "Поиск по пользователям"
				}
				value={search}
				onChange={handleSearch}
				endContent={
					loading ? (
						<svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
							<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
							<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
						</svg>
					) : null
				}
				className="max-w-md pr-4 pl-4 md:pl-0 md:pr-0"
				classNames={{
					inputWrapper: [
						"bg-gray-50",
						"rounded-xl",
						"border",
						"border-gray-200",
						"hover:border-gray-300",
						"focus-within:border-blue-500",
						"transition",
						"shadow-sm",
						"px-3",
						"py-2"
					],
					input: [
						"text-gray-700",
						"placeholder:text-gray-400",
						"text-sm",
						"focus:outline-none"
					]
				}}
			/>

			<div className="hidden md:block">
				<Table aria-label="Users table" className='bg-white rounded-xl'>
					<TableHeader>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Пользователь</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Email</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Дата рождения</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Пол</TableColumn>
						<TableColumn style={{color: '#71717A'}}>Посты</TableColumn>
						<TableColumn style={{color: '#71717A'}}>Лайки</TableColumn>
						<TableColumn style={{color: '#71717A'}}>Комментарии</TableColumn>
						<TableColumn style={{color: '#71717A'}}>Роль</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}> </TableColumn>
					</TableHeader>
					<TableBody>
						{users.map((user) => (
							<TableRow key={user.id}>
								<TableCell>
									<div className="flex items-center gap-2">
										<img
											src={user.image}
											width={24}
											height={24}
											className="w-6 h-6 rounded-full object-cover"
										/>
										<span>
											{`${user.firstName} ${user.lastName}`}
											{user.maidenName ? ` (${user.maidenName})` : ''}
										</span>
									</div>
								</TableCell>
								<TableCell>{user.email}</TableCell>
								<TableCell>{formatBirthDate(user.birthDate)}</TableCell>
								<TableCell>{user.gender === 'male' ? 'Мужской' : user.gender === 'female' ? 'Женский' : user.gender || 'Не указан'}</TableCell>
								<TableCell style={{textAlign: 'center' }}>{user.postsCount || 0}</TableCell>
								<TableCell style={{textAlign: 'center' }}>{user.likesCount || 0}</TableCell>
								<TableCell style={{textAlign: 'center' }}>{user.commentsCount || 0}</TableCell>
								<TableCell>
									<span
										className="flex justify-center px-2 py-1 rounded-full text-sm font-medium"
										style={{
											backgroundColor: user.role === 'admin' || user.role === 'moderator' ? '#F5A524' : '#D4D4D8',
											color: user.role === 'admin' || user.role === 'moderator' ? '#000' : '#000',
										}}
									>
										{user.role === 'admin'
										? 'Администратор'
										: user.role === 'moderator'
										? 'Модератор'
										: 'Пользователь'}
									</span>
								</TableCell>
								<TableCell>
									<Dropdown>
										<DropdownTrigger>
											<Button 
												variant="light" 
												className="text-gray-600 hover:bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center"
											>
												...
											</Button>
										</DropdownTrigger>
										<DropdownMenu 
											aria-label="User actions"
											className="bg-white shadow-lg rounded-lg border border-gray-200 p-1"
										>
											<DropdownItem 
												key="edit" 
												onClick={() => openModal(user)}
												className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
											>
												Редактировать
											</DropdownItem>
											<DropdownItem 
												key="delete" 
												className="text-red-600 hover:bg-red-50 rounded-md px-4 py-2 transition flex items-center gap-2"
												color="danger"
												onClick={() => openDeleteModal(user)}
											>
												Удалить
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className="md:hidden">
				<ul className="bg-white rounded-xl divide-y divide-gray-200">
					{users.map((user) => (
						<li key={user.id} className="p-4">
							<div className="flex justify-between items-start gap-4">
								<div className="flex items-start gap-3 flex-1">
									<div className="flex flex-col gap-1 w-full">
										<img
											src={user.image}
											alt="avatar"
											className="w-10 h-10 rounded-full object-cover"
										/>
										<p className="font-medium text-gray-900">
											{`${user.firstName} ${user.lastName}`}
											{user.maidenName ? ` (${user.maidenName})` : ''}
										</p>
										<div className="mt-1 mb-1">
											<span
												className="inline-flex px-2 py-1 rounded-full text-sm font-medium"
												style={{
													backgroundColor: user.role === 'admin' || user.role === 'moderator' ? '#F5A524' : '#D4D4D8',
													color: user.role === 'admin' || user.role === 'moderator' ? '#000' : '#000',
												}}
											>
												{user.role === 'admin'
												? 'Администратор'
												: user.role === 'moderator'
												? 'Модератор'
												: 'Пользователь'}
											</span>
										</div>
										<p className="text-sm text-blue-600">{user.email}</p>
										<div className="mt-1 flex justify-between gap-4 text-sm text-gray-500">
											<div className="flex flex-col">
												<span className="text-xs">Дата рождения:</span>
												<span className="text-sm">{formatBirthDate(user.birthDate)}</span>
											</div>
											<div className="flex flex-col">
												<span className="text-xs">Пол:</span>
												<span className="text-sm">{user.gender === 'male' ? 'Мужской' : user.gender === 'female' ? 'Женский' : 'Не указан'}</span>
											</div>
										</div>
										<div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
											<span className="flex flex-row items-center">
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
													<path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
													<path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
												</svg>
												{user.postsCount || 0}
											</span>
											<span className="flex flex-row items-center">
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
													<path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
												</svg>
												{user.likesCount || 0}
											</span>
											<span className="flex flex-row items-center">
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
													<path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
												</svg>
												{user.commentsCount || 0}
											</span>
										</div>
									</div>
								</div>
								<Dropdown>
									<DropdownTrigger>
										<Button 
											variant="light" 
											className="text-gray-600 hover:bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center"
										>
											...
										</Button>
									</DropdownTrigger>
									<DropdownMenu 
										aria-label="User actions"
										className="bg-white shadow-lg rounded-lg border border-gray-200 p-1"
									>
										<DropdownItem 
											key="edit" 
											onClick={() => openModal(user)}
											className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
										>
											Редактировать
										</DropdownItem>
										<DropdownItem 
											key="delete" 
											className="text-red-600 hover:bg-red-50 rounded-md px-4 py-2 transition flex items-center gap-2"
											color="danger"
											onClick={() => openDeleteModal(user)}
										>
											Удалить
										</DropdownItem>
									</DropdownMenu>
								</Dropdown>
							</div>
						</li>
					))}
				</ul>
			</div>

			<PaginationBar
				page={page}
				setPage={setPage}
				total={total}
				rowsPerPage={rowsPerPage}
				handleRowsPerPageChange={handleRowsPerPageChange}
			/>
			{notification && (
				<div
					className={`
						fixed left-1/2 transform -translate-x-1/2
						top-4 z-50 px-6 py-3 rounded-lg text-white shadow-lg
						transition-all duration-500
						${showNotif ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}
						${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}
					`}
				>
					{notification.message}
				</div>
			)}
			{isDeleteModalOpen && userToDelete && (
				<div className="fixed inset-0 bg-black-500 bg-opacity-10 backdrop-contrast-50 flex items-center justify-center z-50">
					<div className="bg-white p-10 rounded-2xl shadow-lg w-96 animate-fadeIn relative w-[505px]">
						<button
							onClick={closeDeleteModal}
							className="absolute top-3 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
						>
							<XMarkIcon className="h-6 w-6" />
						</button>
						<h2 className="text-2xl font-bold text-center mt-3 mb-3">Удаление пользователя</h2>
						<p className="text-gray-600 text-center text-lg mb-10">
							Вы действительно хотите удалить <b>{userToDelete.firstName} {userToDelete.lastName}</b>?<br />
							Это действие нельзя отменить.
						</p>
						<div className="flex justify-center gap-4 mb-4">
							<button
								onClick={closeDeleteModal}
								className="flex-1 px-4 py-2 rounded-lg btn-default transition cursor-pointer"
							>
								Не удалять
							</button>
							<button
								onClick={handleDeleteUser}
								disabled={deleting}
								className="flex-1 px-4 py-2 rounded-lg btn-primary flex items-center justify-center gap-2 cursor-pointer"
							>
								Да, удалить
							</button>
						</div>
					</div>
				</div>
			)}
			{isModalOpen && selectedUser && (
				<div className="fixed inset-0 bg-black/10 backdrop-contrast-50 flex items-center justify-center z-50">
					<div className="bg-white p-6 rounded-2xl shadow-lg w-96">
						<div className="flex justify-center items-center mb-4 mt-6">
							<h2 className="text-xl font-bold">Редактирование профиля</h2>
							<button
								onClick={closeModal}
								className="absolute top-30 right-140 text-gray-500 hover:text-gray-700 cursor-pointer"
							>
								<XMarkIcon className="h-6 w-6" />
							</button>
						</div>
						<div className='flex justify-center'>
							<div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-4 overflow-hidden">
								<img src={selectedUser.image} alt="Avatar" className="w-full h-full object-cover" />
							</div>
						</div>
						<form onSubmit={handleSaveChanges}>
							<div className="mb-4">
								<label htmlFor="name" className="block text-xs font-normal text-gray-700 mb-2">ФИО</label>
								<input
									type="text"
									id="name"
									value={name}
									onChange={(e) => setName(e.target.value)}
									className="mt-1 block w-full border border-gray-300 rounded-md p-2"
									required
								/>
							</div>
							<div className="mb-4">
								<label htmlFor="email" className="block text-xs font-normal text-gray-700 mb-2">Email</label>
								<input
									type="email"
									id="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									className="mt-1 block w-full border border-gray-300 rounded-md p-2"
									required
								/>
							</div>
							<div className="mb-4">
								<label htmlFor="birthDate" className="block text-xs font-normal text-gray-700 mb-2">Дата рождения</label>
								<input
									type="date"
									id="birthDate"
									value={birthDate}
									onChange={(e) => setBirthDate(e.target.value)}
									className="mt-1 block w-full border border-gray-300 rounded-md p-2"
								/>
							</div>
							<div className="relative">
								<select
									name="role"
									value={role}
									onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
										setRole(e.target.value as 'user' | 'admin' | 'moderator')
									}
									className="
										w-full p-2 border-2 border-gray-200 rounded-lg appearance-none
										bg-white text-gray-900
										focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
										pr-10 cursor-pointer"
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
							<button
								type="submit"
								className="w-full btn-default px-4 py-2 rounded mt-2 cursor-pointer"
							>
								Сохранить изменения
							</button>
						</form>
					</div>
				</div>
			)}
		</div>
	)
}