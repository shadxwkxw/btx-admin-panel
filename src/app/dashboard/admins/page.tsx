import { getUsers } from "@/services/users";
import AdminsClient from '../../../components/AdminsClient';

export default async function AdminsPage() {
	try {
		const params = 'limit=10&skip=0&sortBy=id&order=asc'
		const data = await getUsers(params) || { users: [], total: 0 }
		const initialData = {
			users: data.users || data || [],
			total: data.total || 0
		}

		return (
			<div className="p-0 md:p-8">
				<AdminsClient initialData={initialData} />
			</div>
		)
	} catch (error) {
		console.error('Ошибка загрузки администраторов:', error)
		return (
			<div className="p-4 md:p-8">
				<h1 className="text-2xl font-bold">Администраторы</h1>
				<p className="text-red-500">Ошибка загрузки. Пожалуйста, повторите позже.</p>
			</div>
		)
	}
}