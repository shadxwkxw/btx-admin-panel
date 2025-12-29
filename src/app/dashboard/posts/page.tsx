import { getPosts } from "@/services/posts";
import PostTable from '@/components/PostTable';

export default async function PostsPage() {
	try {
		const data = await getPosts({})
		const initialData = {
			posts: data.posts || data || [],
			total: data.total || data.length || 0
		}

		return (
			<div className="p-0 md:p-8">
				<div className="mb-6 p-4 md:p-0">
					<h1 className="text-2xl font-bold mb-1 mt-4">Публикации</h1>
					<p className="text-gray-600 text-sm">Управление публикациями пользователей</p>
				</div>
				<PostTable initialData={initialData} />
			</div>
		)
	} catch (error) {
		console.error('Ошибка загрузки постов:', error);
		return (
			<div className="p-4 md:p-8">
				<h1 className="text-2xl font-bold">Публикации</h1>
				<p className="text-red-500">Ошибка загрузки постов. Пожалуйста, повторите позже.</p>
			</div>
		)
	}
}