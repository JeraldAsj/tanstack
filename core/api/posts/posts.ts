import apiClient from "@/core/config/axios";
import type { Post, CreatePostInput, UpdatePostInput } from "@/core/types/post";

// 📌 API Service Layer
// These are plain async functions that call the JSONPlaceholder API.
// They DON'T know about React or hooks — they're pure data-fetching functions.
// TanStack Query hooks (in use-post-service.ts) will wrap these.

// ── GET all posts ───────────────────────────────────────────────────
export const getPosts = async (): Promise<Post[]> => {
    const { data } = await apiClient.get<Post[]>("/posts");
    return data;
};

// ── GET a single post by ID ─────────────────────────────────────────
export const getPost = async (id: number): Promise<Post> => {
    const { data } = await apiClient.get<Post>(`/posts/${id}`);
    return data;
};

// ── CREATE a new post ───────────────────────────────────────────────
export const createPost = async (input: CreatePostInput): Promise<Post> => {
    const { data } = await apiClient.post<Post>("/posts", input);
    return data;
};

// ── UPDATE an existing post ─────────────────────────────────────────
export const updatePost = async (
    id: number,
    input: UpdatePostInput
): Promise<Post> => {
    const { data } = await apiClient.put<Post>(`/posts/${id}`, input);
    return data;
};

// ── DELETE a post ───────────────────────────────────────────────────
export const deletePost = async (id: number): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
};
