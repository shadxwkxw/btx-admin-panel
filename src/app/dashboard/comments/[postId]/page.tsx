"use client";
import React from "react";
import { useState, useEffect } from "react";
import { getComments, getPostById } from "@/services/posts";
import { Input, Card, CardBody, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CommentsPage({ params }: { params: Promise<{ postId: string }> }) {
	const { postId } = React.use(params);
	const [comments, setComments] = useState<any[]>([]);
	const [post, setPost] = useState<any>(null);
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);

	const perPage = 6;
	const filtered = comments.filter((c) =>
		c.body.toLowerCase().includes(search.toLowerCase())
	);

	const paginated = filtered.slice((page - 1) * perPage, page * perPage);

	useEffect(() => {
		const fetchData = async () => {
			const { comments } = await getComments(postId);
			const post = await getPostById(postId);
			setComments(comments);
			setPost(post);
		};
		fetchData();
	}, [postId]);

	return (
		<div className="max-w-[1200px] mx-auto px-0 md:px-4 py-6 md:px-6 md:py-8">
			<div className="flex items-center gap-2 mb-4 md:mb-6">
				<ArrowLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
				<Link
					href="/dashboard/posts"
					className="text-xs md:text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
				>
					Назад к списку публикаций
				</Link>
			</div>

			<div className="px-4 md:px-0 mb-6 md:mb-8">
				<h1 className="text-xl md:text-2xl font-semibold text-gray-900 mb-1 md:mb-2">
					Комментарии к посту
				</h1>
				<p className="text-sm md:text-base font-medium text-gray-500">
					{post ? post.title : "Загрузка информации о публикации..."}
				</p>
			</div>

			<div className="px-4 md:px-0 mb-4 md:mb-6">
				<Input
					placeholder="Поиск по комментариям"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					radius="lg"
					className="w-full"
					classNames={{
						inputWrapper: [
							"bg-gray-50", "rounded-xl", "border", "border-gray-200",
							"hover:border-gray-300", "focus-within:border-blue-500",
							"transition", "shadow-sm", "px-3", "py-2"
						],
						input: [
							"text-gray-700", "placeholder:text-gray-400",
							"text-sm", "focus:outline-none"
						]
					}}
				/>
			</div>

			<Card className="border border-gray-200 rounded-lg shadow-sm bg-white">
				<CardBody className="p-0">
					<Table
						aria-label="Комментарии к посту"
						classNames={{
							wrapper: "p-0",
							table: "min-w-full",
							thead: "hidden md:table-header-group",
							th: "bg-gray-50 text-sm font-semibold text-gray-500 py-4 px-6 text-left",
							td: "text-sm text-gray-900",
						}}
					>
						<TableHeader>
							<TableColumn className="w-3/4">Комментарий</TableColumn>
							<TableColumn className="w-1/4">Автор</TableColumn>
						</TableHeader>

						<TableBody
							emptyContent={
								<TableRow>
									<TableCell colSpan={2} className="text-center py-12 text-gray-500">
										Комментариев нет
									</TableCell>
								</TableRow>
							}
						>
							{paginated.map((comment) => (
								<TableRow
									key={comment.id}
									className="flex flex-col md:table-row border-t border-gray-200"
								>
									<TableCell 
										className="py-0 pb-2 text-sm text-gray-700 block md:table-cell px-4 md:py-4 md:px-6 md:whitespace-pre-wrap md:max-w-xl order-2 md:order-none"
										data-label="Комментарий"
									>
										{comment.body}
									</TableCell>
									<TableCell 
										className="py-2 ml-2 pb-2 text-sm font-medium text-gray-900 block md:table-cell px-4 md:py-4 md:px-6 flex items-center gap-2 md:gap-0 md:flex-col md:items-start order-1 md:order-none"
										data-label="Автор"
									>
										{comment.user?.fullName
											? comment.user.fullName.split(' ').map((part:string, i:number) =>
												i === 1 ? `${part[0]}.` : part
											).join(' ')
											: "Аноним"}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardBody>
			</Card>
		</div>
	)
}