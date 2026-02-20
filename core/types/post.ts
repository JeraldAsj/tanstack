// 📌 TypeScript interfaces for the Post entity.
// These describe the SHAPE of data we get from the API.
// They do NOT validate — that's Zod's job (see core/zod/post.schema.ts).

export interface Post {
    id: number;
    title: string;
    body: string;
    userId: number;
}

// Used when creating a new post (no `id` yet — the server generates it).
export type CreatePostInput = Omit<Post, "id">;

// Used when updating an existing post.
export type UpdatePostInput = Partial<CreatePostInput>;
