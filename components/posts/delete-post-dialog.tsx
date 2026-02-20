"use client";

import { usePostStore } from "@/core/store/post-store";
import { useDeletePost } from "@/core/api/posts/use-post-service";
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
import { AlertCircle, Loader2 } from "lucide-react";

// 📌 DeletePostDialog — confirmation before deleting a post.
// Uses:
//   - Zustand to know WHICH post to delete and whether dialog is open.
//   - TanStack Query mutation to perform the actual deletion.

export default function DeletePostDialog() {
    const { selectedPost, isDeleteDialogOpen, closeDeleteDialog } = usePostStore();

    // 📌 Mutation states:
    //   isPending → delete request is in-flight
    //   isError   → delete request failed
    //   isSuccess → delete completed successfully
    const deleteMutation = useDeletePost();

    const handleDelete = async () => {
        if (!selectedPost) return;

        try {
            await deleteMutation.mutateAsync(selectedPost.id);
            toast.success("Post deleted successfully! 🗑️");
            closeDeleteDialog();
        } catch {
            toast.error("Failed to delete post. Please try again.");
        }
    };

    return (
        <Dialog
            open={isDeleteDialogOpen}
            onOpenChange={(open) => !open && closeDeleteDialog()}
        >
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Delete Post</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-foreground">
                            &quot;{selectedPost?.title}&quot;
                        </span>
                        ? This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>

                {/* 📌 Mutation isError: show inline error if delete failed */}
                {deleteMutation.isError && (
                    <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <p>Failed to delete post. Please try again.</p>
                    </div>
                )}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={closeDeleteDialog}
                        disabled={deleteMutation.isPending}
                    >
                        Cancel
                    </Button>

                    {/* 📌 Mutation isPending: disable button + show spinner while deleting */}
                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                    >
                        {deleteMutation.isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            "Delete"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
