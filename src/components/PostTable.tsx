'use client'
import { useState, useEffect } from 'react';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react';
import { getPosts } from '@/services/posts';
import { getUserById } from '@/services/users';
import { getComments } from '@/services/posts';
import { useRouter } from 'next/navigation';
import type { Post } from '@/types';
import PaginationBar from './PaginationBar';

interface Props {
	initialData: {
		posts: Post[];
		total: number;
	};
}

export default function PostTable({ initialData }: Props) {
	const [posts, setPosts] = useState<Post[]>(initialData.posts);
	const [total, setTotal] = useState<number>(initialData.total);
	const [page, setPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [sortBy, setSortBy] = useState<'id' | 'views'>('id');
	const [order, setOrder] = useState<'asc' | 'desc'>('asc');
	const [search, setSearch] = useState('');
	const [userNames, setUserNames] = useState<Record<number, string>>({});
	const [userAvatars, setUserAvatars] = useState<Record<number, string>>({});
	const [commentsCounts, setCommentsCounts] = useState<Record<number, number>>({});
	const router = useRouter();

	useEffect(() => {
		const fetchPosts = async () => {
			try {
				const data = await getPosts({
					limit: rowsPerPage,
					skip: (page - 1) * rowsPerPage,
					sortBy,
					order,
					search,
				});
				setPosts(data.posts || data || []);
				setTotal(data.total || data.length || 0);
			} catch (error) {
				console.error('Error fetching posts:', error);
			}
		};
		fetchPosts();
	}, [page, rowsPerPage, sortBy, order, search]);

	useEffect(() => {
		const fetchUserData = async () => {
			const uniqueUserIds = Array.from(new Set(posts.map(p => p.userId)));
			const newNames: Record<number, string> = { ...userNames };
			const newAvatars: Record<number, string> = { ...userAvatars };

			for (const id of uniqueUserIds) {
				if (!newNames[id]) {
					try {
						const user = await getUserById(String(id));
						newNames[id] = `${user.firstName} ${user.lastName[0]}.`;
						newAvatars[id] = user.image;
					} catch (e) {
						newNames[id] = 'Неизвестный пользователь';
					}
				}
			}

			setUserNames(newNames);
			setUserAvatars(newAvatars);
		};

		const fetchCommentsCounts = async () => {
			const newCounts: Record<number, number> = { ...commentsCounts };

			for (const post of posts) {
				if (newCounts[post.id] === undefined) {
					try {
						const comments = await getComments(String(post.id));
						newCounts[post.id] = comments?.length ?? 0;
					} catch (e) {
						newCounts[post.id] = 0;
					}
				}
			}

			setCommentsCounts(newCounts);
		};

		if (posts.length > 0) {
			fetchUserData();
			fetchCommentsCounts();
		}
	}, [posts]);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
		setPage(1);
	};

	const handleRowsPerPageChange = (value: number) => {
		setRowsPerPage(value);
		setPage(1);
	};

	const handleSort = (column: typeof sortBy) => {
		if (sortBy === column) {
			setOrder(order === 'asc' ? 'desc' : 'asc');
		} else {
			setSortBy(column);
			setOrder('asc');
		}
		setPage(1);
	};

	const getPostLikes = (post: Post) => {
		if (typeof post.reactions === 'object' && !Array.isArray(post.reactions)) {
			return post.reactions.likes ?? 0;
		}
		return Array.isArray(post.reactions) ? post.reactions.length : 0;
	};

	const sortLabel = sortBy === 'id' ? 'ID' : 'просмотрам';
	const orderLabel = order === 'asc' ? 'возрастанию' : 'убыванию';

	return (
		<div className="flex flex-col gap-4">
			<Input
				placeholder="Поиск по публикациям"
				value={search}
				onChange={handleSearch}
				className="max-w-md pr-4 pl-4 md:pl-0 md:pr-0"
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
			
			<div className="hidden md:block">
				<Table aria-label="Posts table" className="bg-white rounded-xl">
					<TableHeader>
						<TableColumn style={{color: '#71717A', textAlign: 'left', cursor: 'pointer'}} onClick={() => handleSort('id')}>
							ID {sortBy === 'id' ? (order === 'asc' ? '▲' : '▼') : ''}
						</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Пост</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}>Автор</TableColumn>
						<TableColumn style={{color: '#71717A', cursor: 'pointer'}} onClick={() => handleSort('views')}>
							Просмотры {sortBy === 'views' ? (order === 'asc' ? '▲' : '▼') : ''}
						</TableColumn>
						<TableColumn style={{color: '#71717A', cursor: 'pointer'}}>
							Лайки
						</TableColumn>
						<TableColumn style={{color: '#71717A', cursor: 'pointer'}}>
							Комментарии
						</TableColumn>
						<TableColumn style={{color: '#71717A', textAlign: 'left'}}> </TableColumn>
					</TableHeader>
					<TableBody>
						{posts.map((post) => (
							<TableRow key={post.id} className="border-b border-gray-200">
								<TableCell>{post.id}</TableCell>
								<TableCell className="font-medium text-gray-800">{post.title}</TableCell>
								<TableCell>
									<div className="flex items-center gap-2">
										<img
											src={userAvatars[post.userId]}
											alt={userNames[post.userId] || 'Автор'}
											width={24}
											height={24}
											className="w-6 h-6 rounded-full object-cover"
										/>
										<span>{userNames[post.userId] || 'Загрузка...'}</span>
									</div>
								</TableCell>
								<TableCell style={{textAlign: 'center'}}>{post.views}</TableCell>
								<TableCell style={{textAlign: 'center'}}>{getPostLikes(post)}</TableCell>
								<TableCell style={{textAlign: 'center'}}>{commentsCounts[post.id] ?? 'Загрузка...'}</TableCell>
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
										<DropdownMenu aria-label="Post actions" className="bg-white shadow-lg rounded-lg border border-gray-200 p-1">
											<DropdownItem
												key="comments"
												onClick={() => router.push(`/dashboard/comments/${post.id}`)}
												className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
											>
												Комментарии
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
				<div className="flex justify-end pr-4">
					<Dropdown>
						<DropdownTrigger>
							<Button variant="flat" className="text-gray-600 text-sm bg-white rounded-xl">
								Сортировать по {sortLabel} по {orderLabel}
							</Button>
						</DropdownTrigger>
						<DropdownMenu aria-label="Sort options" className="bg-white shadow-lg rounded-lg border border-gray-200 p-1">
							<DropdownItem
								key="id-asc"
								onClick={() => { setSortBy('id'); setOrder('asc'); setPage(1); }}
								className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
							>
								ID по возрастанию
							</DropdownItem>
							<DropdownItem
								key="id-desc"
								onClick={() => { setSortBy('id'); setOrder('desc'); setPage(1); }}
								className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
							>
								ID по убыванию
							</DropdownItem>
							<DropdownItem
								key="views-asc"
								onClick={() => { setSortBy('views'); setOrder('asc'); setPage(1); }}
								className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
							>
								Просмотрам по возрастанию
							</DropdownItem>
							<DropdownItem
								key="views-desc"
								onClick={() => { setSortBy('views'); setOrder('desc'); setPage(1); }}
								className="text-gray-700 hover:bg-gray-50 rounded-md px-4 py-2 transition"
							>
								Просмотрам по убыванию
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				</div>
				<ul className="bg-white rounded-xl divide-y divide-gray-200 mt-4">
					{posts.map((post) => (
						<li key={post.id} className="p-4">
							<div className="flex justify-between items-center">
								<span className="text-gray-600 font-medium">{post.id}</span>
								<Button
									isIconOnly
									variant="light"
									onClick={() => router.push(`/dashboard/comments/${post.id}`)}
								>
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
										<path strokeLinecap="round" strokeLinejoin="round" d="m12.75 15 3-3m0 0-3-3m3 3h-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
									</svg>
								</Button>
							</div>
							<div className="mt-2 flex items-center gap-3">
								<img
									src={userAvatars[post.userId]}
									alt={userNames[post.userId] || 'Автор'}
									className="w-8 h-8 rounded-full object-cover"
								/>
								<span className="font-medium text-gray-900">{userNames[post.userId] || 'Загрузка...'}</span>
							</div>
							<p className="mt-1 text-gray-800 font-semibold">{post.title}</p>
							<div className="mt-2 flex items-center gap-6 text-gray-500 text-sm">
								<span className="flex flex-row items-center">
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
										<path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
										<path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
									</svg>
									{post.views}
								</span>
								<span className="flex flex-row items-center">
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
										<path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
									</svg>
									{getPostLikes(post)}
								</span>
								<span className="flex flex-row items-center">
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 mr-1">
										<path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
									</svg>
									{commentsCounts[post.id] ?? 'Загрузка...'}
								</span>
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
		</div>
	);
}