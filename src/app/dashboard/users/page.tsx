import { getUsers } from "@/services/users";
import UsersClient from '../../../components/UsersClient';

export default async function UsersPage() {
	try {
		const params = 'limit=10&skip=0&sortBy=id&order=asc'
		const data = await getUsers(params) || { users: [], total: 0 }
		const initialData = {
			users: data.users || [],
			total: data.total || 0
		}

		return (
			<div className="md:p-4 md:p-8">
				<UsersClient initialData={initialData} />
			</div>
		)
	} catch (error) {
		console.error('Ошибка загрузки пользователей:', error)
		return (
			<div className="p-4 md:p-8">
				<h1 className="text-2xl font-bold">Пользователи</h1>
				<p className="text-red-500">Ошибка загрузки пользователей. Пожалуйста, попробуйте позже.</p>
			</div>
		)
	}
}