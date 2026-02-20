"use client";

import { useGetPosts } from "@/core/api/posts/use-post-service";
import { usePostStore } from "@/core/store/post-store";
import PostCard from "@/components/posts/post-card";
import PostForm from "@/components/posts/post-form";
import DeletePostDialog from "@/components/posts/delete-post-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, AlertCircle, RefreshCw, Loader2 } from "lucide-react";

// 📌 Posts Page — the main CRUD page.
//
// HOW IT ALL CONNECTS:
//   1. `useGetPosts()` fetches data via TanStack Query.
//   2. The list renders `PostCard`s — each card has Edit/Delete buttons.
//   3. Clicking Edit/Delete updates Zustand → opens the right dialog.
//   4. Dialogs use TanStack Query mutations → on success, cache invalidates
//      → the list automatically re-renders with fresh data.
//
// Notice: NO useEffect, NO useState for data fetching. TanStack Query
// handles loading, error, caching, and refetching for us.

export default function PostsPage() {
    // ── Data fetching via TanStack Query ──────────────────────────────
    // 📌 Destructuring all the important states:
    //   - isPending:  true on FIRST load (no cached data yet)
    //   - isFetching: true whenever a request is in-flight (including bg refetches)
    //   - isError:    true if the query failed
    //   - isSuccess:  true if data is available
    //   - data:       the actual posts array
    //   - error:      the Error object (when isError is true)
    const {
        data,
        isPending,
        isFetching,
        isError,
        isSuccess,
        error,
        refetch,
    } = useGetPosts();

    // ── UI state via Zustand ──────────────────────────────────────────
    const { openCreateForm } = usePostStore();

    // ── Loading State (isPending = first load, no cache) ──────────────
    if (isPending) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-8">
                <div className="mb-8 flex items-center justify-between">
                    <Skeleton className="h-9 w-48" />
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-48 rounded-xl" />
                    ))}
                </div>
            </div>
        );
    }

    // ── Error State ───────────────────────────────────────────────────
    if (isError) {
        return (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 py-20 text-center">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <h2 className="text-xl font-semibold">Failed to load posts</h2>
                <p className="text-sm text-muted-foreground">
                    {error?.message || "An unexpected error occurred."}
                </p>
                <Button variant="outline" onClick={() => refetch()}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                </Button>
            </div>
        );
    }

    // ── Success State (isSuccess = data is available) ─────────────────
    if (isSuccess) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-8">
                {/* ── Page Header ──────────────────────────────────────────── */}
                <div className="mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Posts</h1>
                            <p className="text-muted-foreground">
                                {data.length} posts from JSONPlaceholder
                            </p>
                        </div>

                        {/* 📌 isFetching: subtle spinner during background refetches.
                This shows when TanStack Query is silently refreshing data
                (e.g., after a mutation invalidates the cache).
                isPending would NOT be true here because we already have cached data. */}
                        {isFetching && (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                    </div>

                    <Button onClick={openCreateForm}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Post
                    </Button>
                </div>

                {/* ── Posts Grid ────────────────────────────────────────────── */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {data.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>

                {/* ── Dialogs (controlled by Zustand) ──────────────────────── */}
                <PostForm />
                <DeletePostDialog />
            </div>
        );
    }

    return null;
}
