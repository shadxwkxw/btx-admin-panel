export interface User {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    maidenName?: string;
    email: string;
    birthDate: string;
    image: string;
    gender: string;
    role: 'admin' | 'moderator' | 'user';
    postsCount?: number;
    likesCount?: number;
    commentsCount?: number;
}

export interface Admin {
    id: string;
    name: string;
    email: string;
    role: 'moderator' | 'admin';
    avatar?: string;
}

export interface Post {
    id: number;
    title: string;
    body: string;
    reactions: {
        likes: number;
        dislikes: number;
    };
    views: number;
    userId: number;
}