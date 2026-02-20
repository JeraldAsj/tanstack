"use client";

import type { Post } from "@/core/types/post";
import { usePostStore } from "@/core/store/post-store";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";

// 📌 PostCard — displays a single post.
// It doesn't fetch data or manage state — it just receives a `post` prop.
// Actions (edit, delete) update the Zustand store, which opens the right dialog.

interface PostCardProps {
    post: Post;
}

export default function PostCard({ post }: PostCardProps) {
    const { openEditForm, openDeleteDialog } = usePostStore();

    return (
        <Card className="group transition-all hover:shadow-md">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">
                        {post.title}
                    </CardTitle>
                    <Badge variant="secondary" className="shrink-0">
                        ID: {post.id}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">
                    {post.body}
                </p>
            </CardContent>

            <CardFooter className="flex justify-between">
                <span className="text-xs text-muted-foreground">
                    User #{post.userId}
                </span>

                {/* Action buttons — visible on hover for cleaner UI */}
                <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditForm(post)}
                    >
                        <Pencil className="mr-1 h-3 w-3" />
                        Edit
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => openDeleteDialog(post)}
                    >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
