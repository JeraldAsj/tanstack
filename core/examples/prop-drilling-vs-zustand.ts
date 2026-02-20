// 🎓 TEACHING EXAMPLE: Prop Drilling vs Zustand
//
// This file is NOT used in the app. It's a side-by-side comparison
// to show your junior WHY we use Zustand.
//
// ════════════════════════════════════════════════════════════════════
//  ❌ THE PROBLEM: Prop Drilling
// ════════════════════════════════════════════════════════════════════
//
// Imagine we have this component tree:
//
//   PostsPage
//     └─ PostsList
//          └─ PostCard
//               └─ PostActions  (needs: selectedPost, openEditForm)
//
// WITHOUT Zustand, you'd have to pass state & handlers DOWN through
// every level — even if the middle components don't use them.
//
// function PostsPage() {
//   const [selectedPost, setSelectedPost] = useState<Post | null>(null);
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//
//   const openEditForm = (post: Post) => {
//     setSelectedPost(post);
//     setIsFormOpen(true);
//   };
//
//   const openDeleteDialog = (post: Post) => {
//     setSelectedPost(post);
//     setIsDeleteDialogOpen(true);
//   };
//
//   const closeForm = () => {
//     setSelectedPost(null);
//     setIsFormOpen(false);
//   };
//
//   return (
//     <div>
//       {/* 😩 Passing everything down as props... */}
//       <PostsList
//         selectedPost={selectedPost}
//         isFormOpen={isFormOpen}
//         isDeleteDialogOpen={isDeleteDialogOpen}
//         openEditForm={openEditForm}          // ← prop 1
//         openDeleteDialog={openDeleteDialog}  // ← prop 2
//         closeForm={closeForm}                // ← prop 3
//       />
//       <PostForm
//         selectedPost={selectedPost}
//         isFormOpen={isFormOpen}
//         closeForm={closeForm}
//       />
//     </div>
//   );
// }
//
// function PostsList({
//   openEditForm,        // ← received but doesn't use it, just passes down
//   openDeleteDialog,    // ← same
//   closeForm,           // ← same
// }: PostsListProps) {
//   return (
//     <div>
//       {posts.map((post) => (
//         <PostCard
//           key={post.id}
//           post={post}
//           openEditForm={openEditForm}          // ← passing down AGAIN
//           openDeleteDialog={openDeleteDialog}  // ← passing down AGAIN
//         />
//       ))}
//     </div>
//   );
// }
//
// function PostCard({
//   post,
//   openEditForm,        // ← finally used here!
//   openDeleteDialog,    // ← finally used here!
// }: PostCardProps) {
//   return (
//     <div>
//       <h3>{post.title}</h3>
//       <button onClick={() => openEditForm(post)}>Edit</button>
//       <button onClick={() => openDeleteDialog(post)}>Delete</button>
//     </div>
//   );
// }
//
// 😩 PROBLEMS:
//   1. PostsList doesn't care about openEditForm — it just passes it through
//   2. If you add a new action, you update EVERY component in the chain
//   3. Hard to refactor — moving PostCard breaks the prop chain
//   4. TypeScript interfaces get bloated with props they don't use
//
//
// ════════════════════════════════════════════════════════════════════
//  ✅ THE SOLUTION: Zustand
// ════════════════════════════════════════════════════════════════════
//
// With Zustand, ANY component can directly access what it needs.
// No passing through middle components.
//
// function PostsPage() {
//   // 🎉 No state management here at all!
//   return (
//     <div>
//       <PostsList />
//       <PostForm />
//     </div>
//   );
// }
//
// function PostsList() {
//   // 🎉 No props received or passed!
//   return (
//     <div>
//       {posts.map((post) => (
//         <PostCard key={post.id} post={post} />
//       ))}
//     </div>
//   );
// }
//
// function PostCard({ post }: { post: Post }) {
//   // 🎉 Grabs what it needs directly from the store!
//   const { openEditForm, openDeleteDialog } = usePostStore();
//
//   return (
//     <div>
//       <h3>{post.title}</h3>
//       <button onClick={() => openEditForm(post)}>Edit</button>
//       <button onClick={() => openDeleteDialog(post)}>Delete</button>
//     </div>
//   );
// }
//
// ✅ BENEFITS:
//   1. PostsList doesn't touch openEditForm — it shouldn't know about it
//   2. Adding a new action? Just add it to the store. No prop chain updates.
//   3. Components are independent — move them anywhere, they still work.
//   4. Clean interfaces — each component only declares what IT needs.
//
//
// ════════════════════════════════════════════════════════════════════
//  🔑 VISUAL COMPARISON
// ════════════════════════════════════════════════════════════════════
//
//  PROP DRILLING:                    ZUSTAND:
//
//  Page ──prop──▶ List               Page            Store
//                  │                  List         ◀── ──▶
//                prop                 Card ◀───────────┘
//                  │
//                  ▼
//                Card                 Each component talks
//                                     directly to the store.
//  Every level must pass              No middlemen.
//  props it doesn't use.
//

export { };
