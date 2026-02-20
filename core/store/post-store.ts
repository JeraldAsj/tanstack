import { create } from "zustand";
import type { Post } from "@/core/types/post";

// 📌 Zustand Store — manages CLIENT-SIDE / UI state only.
//
// 🔑 KEY CONCEPT for juniors:
//   - SERVER state (posts list, loading, errors) → TanStack Query
//   - CLIENT state (which dialog is open, which post is selected) → Zustand
//
// This separation keeps things clean:
//   - Zustand doesn't fetch data or deal with caching.
//   - TanStack Query doesn't care about UI toggles.

interface PostStore {
    // ── State ───────────────────────────────────────────────────────
    selectedPost: Post | null;
    isFormOpen: boolean;
    isDeleteDialogOpen: boolean;

    // ── Actions ─────────────────────────────────────────────────────
    setSelectedPost: (post: Post | null) => void;

    // Open the form in CREATE mode (no post selected)
    openCreateForm: () => void;

    // Open the form in EDIT mode (with a post pre-filled)
    openEditForm: (post: Post) => void;

    // Close the form and clear selection
    closeForm: () => void;

    // Delete dialog
    openDeleteDialog: (post: Post) => void;
    closeDeleteDialog: () => void;
}

export const usePostStore = create<PostStore>((set) => ({
    // ── Initial State ───────────────────────────────────────────────
    selectedPost: null,
    isFormOpen: false,
    isDeleteDialogOpen: false,

    // ── Action Implementations ──────────────────────────────────────
    setSelectedPost: (post) => set({ selectedPost: post }),

    openCreateForm: () => set({ isFormOpen: true, selectedPost: null }),

    openEditForm: (post) => set({ isFormOpen: true, selectedPost: post }),

    closeForm: () => set({ isFormOpen: false, selectedPost: null }),

    openDeleteDialog: (post) =>
        set({ isDeleteDialogOpen: true, selectedPost: post }),

    closeDeleteDialog: () =>
        set({ isDeleteDialogOpen: false, selectedPost: null }),
}));
