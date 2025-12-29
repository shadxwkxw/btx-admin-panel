'use client';
import { useState } from 'react';
import { addUser } from "@/services/users";
import UserTable from '@/components/UserTable';
import { User } from '@/types';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Avatar from '../assets/Avatar.svg'

export default function AdminsClient({ initialData }: { initialData: { users: User[]; total: number } }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [users, setUsers] = useState(initialData.users);
    const [total, setTotal] = useState(initialData.total);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

	const iconClass = 'w-12 h-12'

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const [firstName, ...lastNameParts] = name.split(' ');
        const lastName = lastNameParts.join(' ');

        const birth = new Date(birthDate);
        const ageDifMs = Date.now() - birth.getTime();
        const ageDate = new Date(ageDifMs);
        const age = Math.abs(ageDate.getUTCFullYear() - 1970);

        const newUser = {
            firstName,
            lastName,
            email,
            birthDate,
            age,
            role: 'admin',
        };

        try {
            const addedUser: User = await addUser(newUser);
            setUsers([addedUser, ...users]);
            setTotal(total + 1);
            setIsModalOpen(false);
            setName('');
            setEmail('');
            setBirthDate('');
        } catch (err) {
            setError('Ошибка добавления пользователя');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4 md:gap-0 p-4 md:p-0">
                <div className="flex flex-col w-full md:w-auto">
                    <h1 className="text-2xl font-semibold mb-1">Администраторы</h1>
                    <p className="text-gray-600">Управление администраторами системы</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary w-full md:w-auto px-4 py-2 rounded-xl flex items-center justify-center cursor-pointer"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Добавить администратора
                </button>
            </div>
            <UserTable initialData={{ users, total }} filterType="admins" />

            {isModalOpen && (
                <div className="fixed inset-0 bg-black-500 bg-opacity-10 backdrop-contrast-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-2xl shadow-lg w-96">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Добавление администратора</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
						        className="absolute -top-3 -right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
                            >
                                <XMarkIcon className="h-6 w-6 cursor-pointer" />
                            </button>
                        </div>
                        <div className='flex justify-center'>
                            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                                <Avatar className={iconClass} alt="Avatar" />
                            </div>
                        </div>
                        {error && <p className="text-red-500 mb-4">{error}</p>}
                        <form onSubmit={handleAddAdmin}>
                            <div className="mb-4">
                                <label htmlFor="name" className="block text-xs font-normal text-gray-700 mb-2">ФИО</label>
                                <input
                                    type="text"
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                                    placeholder="Титова Тея Германовна"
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
                                    placeholder="ivan@example.com"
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
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? 'Сохранение...' : 'Сохранить'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}