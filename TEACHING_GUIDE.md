# 🎓 Teaching Guide — Modern React Data Patterns

A step-by-step guide to walk your junior through this codebase. Each section builds on the previous one.

---

## 📋 Session Plan (3–4 hours)

| # | Topic | Time | Files |
|---|-------|------|-------|
| 1 | The Big Picture | 15 min | — |
| 2 | Axios — HTTP Client | 20 min | `core/config/axios.ts` |
| 3 | TypeScript Types vs Zod Schemas | 20 min | `core/types/post.ts`, `core/zod/post.schema.ts` |
| 4 | TanStack Query — Server State | 45 min | `core/api/posts/posts.ts`, `core/api/posts/use-post-service.ts` |
| 5 | Zustand — Client State | 20 min | `core/store/post-store.ts` |
| 6 | React Hook Form + Zod | 30 min | `components/posts/post-form.tsx` |
| 7 | Putting It All Together | 30 min | `app/posts/page.tsx` |
| 8 | Exercises | — | — |

---

## 1️⃣ The Big Picture (15 min)

Start by explaining **why** we need these libraries. Draw this on a whiteboard:

```
┌──────────────────────────────────────────────────────┐
│                     Your React App                   │
│                                                      │
│   ┌─────────────┐          ┌──────────────────────┐  │
│   │  UI State    │          │  Server State         │  │
│   │  (Zustand)   │          │  (TanStack Query)     │  │
│   │              │          │                       │  │
│   │  • dialogs   │          │  • posts list         │  │
│   │  • selected  │          │  • loading/error      │  │
│   │  • toggles   │          │  • caching            │  │
│   └─────────────┘          └───────────┬───────────┘  │
│                                        │              │
│                                   ┌────▼────┐         │
│                                   │  Axios  │         │
│                                   └────┬────┘         │
│                                        │              │
└────────────────────────────────────────┼──────────────┘
                                         │
                                    ┌────▼────┐
                                    │   API   │
                                    └─────────┘
```

### Key question to ask your junior:
> "What's the difference between **UI state** and **server state**?"

**UI state** = things only the browser knows (is a modal open? which tab is active?)
**Server state** = data that lives on a server (posts, users, orders)

This distinction is the foundation of the entire architecture.

---

## 2️⃣ Axios — HTTP Client (20 min)

📁 **Open:** `core/config/axios.ts`

### What to cover:
1. **Why not just `fetch`?** — Axios gives us interceptors, automatic JSON parsing, timeout handling, and request cancellation out of the box.

2. **Walk through the instance creation:**
   ```typescript
   const apiClient = axios.create({
     baseURL: "https://jsonplaceholder.typicode.com",
     timeout: 10000,
   });
   ```
   > "Every request from our app now automatically prepends this base URL."

3. **Explain interceptors — the middleware of HTTP:**
   - **Request interceptor** → runs BEFORE every request (attach tokens, log)
   - **Response interceptor** → runs AFTER every response (handle 401, 500)

### 💬 Discussion prompt:
> "If the user's auth token expires and the API returns 401, where would we handle the auto-logout?"

**Answer:** In the response interceptor — one place, handles it for ALL API calls.

---

## 3️⃣ Types vs Zod Schemas (20 min)

📁 **Open:** `core/types/post.ts` and `core/zod/post.schema.ts` side by side

### What to cover:

1. **TypeScript types = compile-time only:**
   ```typescript
   interface Post {
     id: number;
     title: string;
   }
   ```
   > "This disappears when the code is compiled to JavaScript. It can't catch bad data at runtime."

2. **Zod schemas = runtime validation:**
   ```typescript
   const postSchema = z.object({
     title: z.string().min(3, "Title must be at least 3 characters"),
   });
   ```
   > "This actually runs in the browser and throws errors if data is invalid."

3. **The magic — infer types from Zod:**
   ```typescript
   type PostFormValues = z.infer<typeof postSchema>;
   // No need to write the type manually — it's generated from the schema!
   ```

### 💬 Discussion prompt:
> "Can you think of a scenario where TypeScript says the data is valid, but it's actually wrong at runtime?"

**Answer:** API returns `{ title: 123 }` instead of `{ title: "hello" }`. TypeScript can't catch this — Zod can.

---

## 4️⃣ TanStack Query — Server State (45 min)

This is the biggest topic. Split into two parts.

### Part A: Queries (reading data)

📁 **Open:** `core/api/posts/posts.ts` → `core/api/posts/use-post-service.ts`

1. **Show the raw API function first:**
   ```typescript
   export const getPosts = async (): Promise<Post[]> => {
     const { data } = await apiClient.get<Post[]>("/posts");
     return data;
   };
   ```
   > "This is just a regular async function. No React involved."

2. **Then show the hook that wraps it:**
   ```typescript
   export const useGetPosts = () => {
     return useQuery({
       queryKey: postKeys.all,    // Cache key
       queryFn: getPosts,          // The function to call
     });
   };
   ```

3. **Explain the 6 return values — this is critical:**

   | State | When it's true | What to show |
   |-------|---------------|-------------|
   | `isPending` | First load, no cache | Loading skeleton |
   | `isFetching` | Any network request (including bg refetch) | Subtle spinner |
   | `isError` | Query failed | Error message + retry |
   | `isSuccess` | Data available | The actual content |
   | `data` | When isSuccess | Post array |
   | `error` | When isError | Error object |

4. **Live demo: Open React Query DevTools** (floating icon bottom-left):
   - Show the cache entries
   - Navigate away and back — data loads instantly from cache
   - Explain `staleTime` — how long until data is considered "stale"

### Part B: Mutations (writing data)

1. **Show the create mutation:**
   ```typescript
   export const useCreatePost = () => {
     const queryClient = useQueryClient();
     return useMutation({
       mutationFn: (input) => createPost(input),
       onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: postKeys.all });
       },
     });
   };
   ```

2. **Explain the flow:**
   > "When a mutation succeeds → we invalidate the query → TanStack Query automatically refetches → the list updates. No manual `setState`!"

3. **Mutation states — show in `post-form.tsx`:**

   | State | Use for |
   |-------|---------|
   | `isPending` | Disable submit button, show spinner |
   | `isError` | Show inline error message |
   | `isSuccess` | Close dialog, show toast |

### 💬 Discussion prompt:
> "What would happen if we DON'T call `invalidateQueries` after creating a post?"

**Answer:** The posts list would show stale/old data until the user refreshes or the `staleTime` expires.

---

## 5️⃣ Zustand — Client State (20 min)

📁 **Open:** `core/store/post-store.ts`

### What to cover:

1. **Why not just `useState`?**
   > "When multiple components need the same state (e.g., 'which post is selected'), you'd need prop drilling or Context. Zustand gives you a global store that any component can read from."

2. **The create pattern:**
   ```typescript
   export const usePostStore = create<PostStore>((set) => ({
     selectedPost: null,
     isFormOpen: false,
     openCreateForm: () => set({ isFormOpen: true, selectedPost: null }),
     openEditForm: (post) => set({ isFormOpen: true, selectedPost: post }),
   }));
   ```

3. **Using it in components:**
   ```typescript
   // In PostCard — sets state
   const { openEditForm } = usePostStore();
   <Button onClick={() => openEditForm(post)}>Edit</Button>

   // In PostForm — reads state
   const { selectedPost, isFormOpen } = usePostStore();
   ```

### 💬 Discussion prompt:
> "Why don't we store the posts list in Zustand?"

**Answer:** Posts come from the server — that's TanStack Query's job. Zustand is only for things the server doesn't know about (UI state).

---

## 6️⃣ React Hook Form + Zod (30 min)

📁 **Open:** `components/posts/post-form.tsx`

### What to cover:

1. **The setup — connecting RHF to Zod:**
   ```typescript
   const { register, handleSubmit, reset, formState: { errors } } = useForm<PostFormValues>({
     resolver: zodResolver(postSchema),
   });
   ```
   > "The `resolver` tells React Hook Form: 'Use this Zod schema to validate.'"

2. **`register` — the magic function:**
   ```tsx
   <Input {...register("title")} />
   ```
   > "This connects the input to RHF. It handles onChange, onBlur, ref — everything. Zero boilerplate."

3. **Validation errors:**
   ```tsx
   {errors.title && <p className="text-destructive">{errors.title.message}</p>}
   ```
   > "The error message comes from the Zod schema: `z.string().min(3, 'Title must be at least 3 characters')`"

4. **Live demo: Submit an empty form:**
   - Show validation errors appearing
   - Show that the API is NOT called (Zod blocks it)
   - Fill in valid data → submit → toast appears

### 💬 Discussion prompt:
> "Why use React Hook Form instead of just `useState` for each field?"

**Answer:** Performance — RHF only re-renders the specific field that changed, not the entire form. With `useState`, changing one field re-renders everything.

---

## 7️⃣ Putting It All Together (30 min)

📁 **Open:** `app/posts/page.tsx`

Walk through the entire data flow for **creating a post**:

```
1. User clicks "New Post"
   └→ Zustand: openCreateForm()  →  isFormOpen = true

2. Dialog opens (PostForm)
   └→ React Hook Form initializes with empty values

3. User fills form and clicks "Create Post"
   └→ RHF calls handleSubmit → Zod validates
   └→ If valid: createMutation.mutateAsync(values)

4. Mutation fires
   └→ isPending = true → button shows spinner
   └→ Axios POST /posts → interceptor logs it

5. API responds 201
   └→ isSuccess = true
   └→ onSuccess: invalidateQueries(["posts"])
   └→ toast.success("Post created!")
   └→ Zustand: closeForm()

6. TanStack Query refetches
   └→ isFetching = true → subtle spinner in header
   └→ New data arrives → list re-renders with new post
```

---

## 8️⃣ Exercises for Your Junior

### 🟢 Easy
1. **Add a search bar** that filters posts by title (client-side, using Zustand to store the search term)
2. **Add a character counter** to the body textarea in the form

### 🟡 Medium
3. **Add pagination** — fetch only 10 posts at a time using `?_page=1&_limit=10` query params
4. **Add a "View Post" page** at `/posts/[id]` using `useGetPost(id)`
5. **Add optimistic updates** to the delete mutation (remove the post from the list immediately, restore if the API fails)

### 🔴 Advanced
6. **Add infinite scrolling** using `useInfiniteQuery` instead of `useQuery`
7. **Add a Comments feature** — each post has comments (`/posts/1/comments`). Create the full stack: types, Zod schema, API service, hooks, Zustand store, and UI
8. **Add debounced search** — search posts on the server using `?q=searchTerm` with a debounced input

---

## 📚 Resources

| Topic | Link |
|-------|------|
| TanStack Query Docs | https://tanstack.com/query/latest/docs |
| Zustand Docs | https://zustand.docs.pmnd.rs |
| React Hook Form Docs | https://react-hook-form.com |
| Zod Docs | https://zod.dev |
| Axios Docs | https://axios-http.com/docs |
| JSONPlaceholder | https://jsonplaceholder.typicode.com |
