"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postSchema, type PostFormValues } from "@/core/zod/post.schema";
import { useCreatePost, useUpdatePost } from "@/core/api/posts/use-post-service";
import { usePostStore } from "@/core/store/post-store";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Loader2 } from "lucide-react";

// 📌 PostForm — handles both CREATE and EDIT.
//
// How it works:
//   1. React Hook Form manages form state (values, errors, submit).
//   2. Zod validates the form fields via `zodResolver`.
//   3. On submit, we call the appropriate TanStack Query mutation.
//   4. Zustand controls whether the dialog is open and which post is selected.

export default function PostForm() {

    // ── Zustand state ─────────────────────────────────────────────────
    const { selectedPost, isFormOpen, closeForm } = usePostStore();
    const isEditMode = !!selectedPost;

    // ── TanStack Query mutations ──────────────────────────────────────
    // 📌 Mutation states:
    //   isPending → mutation is in-flight (disable submit button, show spinner)
    //   isError   → mutation failed (show inline error message)
    //   isSuccess → mutation succeeded (show success indicator)
    const createMutation = useCreatePost();
    const updateMutation = useUpdatePost();

    // Pick the active mutation based on mode
    const activeMutation = isEditMode ? updateMutation : createMutation;

    // ── React Hook Form setup ─────────────────────────────────────────
    // `zodResolver(postSchema)` tells RHF to validate against our Zod schema.
    const {
        register,       // Connects an <input> to RHF
        handleSubmit,   // Wraps our submit handler with validation
        reset,          // Resets form values
        formState: { errors, isSubmitting },
    } = useForm<PostFormValues>({
        resolver: zodResolver(postSchema),
        defaultValues: {
            title: "",
            body: "",
            userId: 1,
        },
    });

    // ── Pre-fill form when editing ────────────────────────────────────
    useEffect(() => {
        if (selectedPost) {
            reset({
                title: selectedPost.title,
                body: selectedPost.body,
                userId: selectedPost.userId,
            });
        } else {
            reset({ title: "", body: "", userId: 1 });
        }
    }, [selectedPost, reset]);

    // ── Submit handler ────────────────────────────────────────────────
    const onSubmit = async (values: PostFormValues) => {
        try {
            if (isEditMode && selectedPost) {
                await updateMutation.mutateAsync({
                    id: selectedPost.id,
                    input: values,
                });
                toast.success("Post updated successfully! 🎉");
            } else {
                await createMutation.mutateAsync(values);
                toast.success("Post created successfully! 🎉");
            }
            closeForm();
        } catch {
            toast.error("Something went wrong. Please try again.");
        }
    };

    return (
        <Dialog open={isFormOpen} onOpenChange={(open) => !open && closeForm()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>
                        {isEditMode ? "Edit Post" : "Create New Post"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the post details below."
                            : "Fill in the details to create a new post."}
                    </DialogDescription>
                </DialogHeader>

                {/* 📌 Mutation isError: show an inline error banner if the API call failed */}
                {activeMutation.isError && (
                    <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <p>Failed to {isEditMode ? "update" : "create"} post. Please try again.</p>
                    </div>
                )}

                {/* 📌 `handleSubmit` validates via Zod before calling `onSubmit` */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Title Field */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            placeholder="Enter post title..."
                            {...register("title")}
                        />
                        {errors.title && (
                            <p className="text-sm text-destructive">{errors.title.message}</p>
                        )}
                    </div>

                    {/* Body Field */}
                    <div className="space-y-2">
                        <Label htmlFor="body">Body</Label>
                        <textarea
                            id="body"
                            placeholder="Write your post content..."
                            className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...register("body")}
                        />
                        {errors.body && (
                            <p className="text-sm text-destructive">{errors.body.message}</p>
                        )}
                    </div>

                    {/* User ID Field */}
                    <div className="space-y-2">
                        <Label htmlFor="userId">User ID</Label>
                        <Input
                            id="userId"
                            type="number"
                            placeholder="1"
                            {...register("userId", { valueAsNumber: true })}
                        />
                        {errors.userId && (
                            <p className="text-sm text-destructive">
                                {errors.userId.message}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeForm}
                            disabled={activeMutation.isPending}
                        >
                            Cancel
                        </Button>

                        {/* 📌 Mutation isPending: disable button + show spinner while saving */}
                        <Button
                            type="submit"
                            disabled={isSubmitting || activeMutation.isPending}
                        >
                            {activeMutation.isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : isEditMode ? (
                                "Update Post"
                            ) : (
                                "Create Post"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
