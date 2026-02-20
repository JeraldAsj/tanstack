import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPost, deletePost, getPost, getPosts, updatePost } from "./posts";
import type { CreatePostInput, UpdatePostInput } from "@/core/types/post";

// 📌 Query Keys
// TanStack Query identifies cached data by "query keys".
// Using a constant object keeps keys consistent across the app.
// Think of it like a dictionary: ["posts"] = the list, ["posts", 1] = post #1.
export const postKeys = {
    all: ["posts"] as const,
    detail: (id: number) => ["posts", id] as const,
};

// ═══════════════════════════════════════════════════════════════════
//  QUERIES (reading data)
// ═══════════════════════════════════════════════════════════════════
//
// 📌 Query return values explained:
//
//   isPending  → true when there is NO cached data yet and the query is
//                still fetching for the FIRST time. Use this for initial
//                loading skeletons.
//
//   isFetching → true whenever a network request is in-flight, INCLUDING
//                background refetches. Use this for subtle "refreshing"
//                indicators (e.g. a spinner in the header).
//
//   isError    → true if the query failed. `error` contains the Error object.
//
//   isSuccess  → true if the query has data and no error. This is the
//                "happy path" — safe to render `data`.
//
//   data       → The actual response data (typed!). Only available when
//                isSuccess is true.
//
//   error      → The Error object. Only available when isError is true.

// ── Fetch all posts ─────────────────────────────────────────────────
export const useGetPosts = () => {
    return useQuery({
        queryKey: postKeys.all,
        queryFn: getPosts,
    });

    // 💡 The component destructures:
    // const { data, isPending, isFetching, isError, isSuccess, error } = useGetPosts();
};

// ── Fetch a single post ─────────────────────────────────────────────
// `enabled: !!id` prevents the query from running if `id` is undefined.
export const useGetPost = (id?: number) => {
    return useQuery({
        queryKey: postKeys.detail(id!),
        queryFn: () => getPost(id!),
        enabled: !!id,
    });
};

// ═══════════════════════════════════════════════════════════════════
//  MUTATIONS (writing data)
// ═══════════════════════════════════════════════════════════════════
//
// 📌 Mutation return values explained:
//
//   isPending  → true while the mutation is in-flight. Use this to
//                disable the submit button or show a spinner.
//
//   isError    → true if the mutation failed. Use this to show an
//                error message in the form.
//
//   isSuccess  → true if the mutation succeeded. Use this to show
//                a success message, close the dialog, etc.
//
//   mutate()   → Fire-and-forget. Calls the mutation function.
//   mutateAsync() → Returns a Promise so you can await it.
//
// 📌 After a mutation succeeds we call `invalidateQueries`.
//    This tells TanStack Query: "the server data changed — refetch!"
//    The posts list automatically updates without manual setState.

// ── Create a post ───────────────────────────────────────────────────
export const useCreatePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: CreatePostInput) => createPost(input),
        onSuccess: () => {
            // Invalidate the posts list so it refetches with the new post.
            queryClient.invalidateQueries({ queryKey: postKeys.all });
        },
    });

    // 💡 The component destructures:
    // const { mutateAsync, isPending, isError, isSuccess } = useCreatePost();
};

// ── Update a post ───────────────────────────────────────────────────
export const useUpdatePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, input }: { id: number; input: UpdatePostInput }) =>
            updatePost(id, input),
        onSuccess: (_data, variables) => {
            // Invalidate both the list AND the specific post's detail cache.
            queryClient.invalidateQueries({ queryKey: postKeys.all });
            queryClient.invalidateQueries({
                queryKey: postKeys.detail(variables.id),
            });
        },
    });
};

// ── Delete a post ───────────────────────────────────────────────────
export const useDeletePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => deletePost(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: postKeys.all });
        },
    });
};
