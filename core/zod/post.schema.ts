import { z } from "zod";

// 📌 Zod Schema — defines VALIDATION rules for the Post form.
//
// Why Zod?
//   - TypeScript types disappear at runtime. Zod validates at runtime.
//   - It integrates with React Hook Form via `@hookform/resolvers/zod`.
//   - You define the shape ONCE and get both validation + TypeScript type.

export const postSchema = z.object({
    title: z
        .string()
        .min(3, "Title must be at least 3 characters")
        .max(100, "Title must be under 100 characters"),

    body: z
        .string()
        .min(10, "Body must be at least 10 characters")
        .max(1000, "Body must be under 1000 characters"),

    userId: z
        .number()
        .int()
        .positive("User ID must be a positive number"),
});

// 📌 Infer the TypeScript type directly from the schema.
// This means you never need to manually keep a type in sync with validation.
export type PostFormValues = z.infer<typeof postSchema>;
