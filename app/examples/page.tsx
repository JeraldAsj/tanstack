"use client";

import { useState } from "react";
import { usePostStore } from "@/core/store/post-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDown, Zap } from "lucide-react";

// ════════════════════════════════════════════════════════════════════
// Fake post data for the demo
// ════════════════════════════════════════════════════════════════════
const fakePosts = [
    { id: 1, title: "Learn React", body: "React is awesome!", userId: 1 },
    { id: 2, title: "Learn Zustand", body: "Simple state management", userId: 1 },
];

// ════════════════════════════════════════════════════════════════════
//  ❌ PROP DRILLING VERSION
// ════════════════════════════════════════════════════════════════════

// Level 1: The Page — creates state & passes it down
function DrillPage() {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <div className="space-y-3">
            <ComponentLabel name="PostsPage" level={1} type="drill" />
            <p className="text-xs text-muted-foreground">
                I own the state: <code>selected = &quot;{selected ?? "null"}&quot;</code>
            </p>
            <PropArrow label="selected, setSelected" />
            {/* 👇 Passing state DOWN even though PostsList doesn't use it */}
            <DrillList selected={selected} setSelected={setSelected} />
        </div>
    );
}

// Level 2: The List — receives props it doesn't use, just passes them down
function DrillList({
    selected,
    setSelected,
}: {
    selected: string | null;
    setSelected: (v: string | null) => void;
}) {
    return (
        <div className="ml-6 space-y-3 border-l-2 border-dashed border-orange-400/50 pl-4">
            <ComponentLabel name="PostsList" level={2} type="drill" />
            <p className="text-xs text-orange-500 font-medium">
                😩 I receive <code>selected</code> & <code>setSelected</code> but I
                don&apos;t use them! I just pass them down...
            </p>
            <PropArrow label="selected, setSelected" />
            <div className="space-y-2">
                {fakePosts.map((post) => (
                    <DrillCard
                        key={post.id}
                        title={post.title}
                        selected={selected}
                        setSelected={setSelected}
                    />
                ))}
            </div>
        </div>
    );
}

// Level 3: The Card — finally uses the props
function DrillCard({
    title,
    selected,
    setSelected,
}: {
    title: string;
    selected: string | null;
    setSelected: (v: string | null) => void;
}) {
    const isActive = selected === title;
    return (
        <div
            className={`ml-6 rounded-lg border p-3 transition-colors ${isActive ? "border-orange-400 bg-orange-50 dark:bg-orange-950/20" : ""}`}
        >
            <ComponentLabel name="PostCard" level={3} type="drill" />
            <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-medium">{title}</span>
                <Button
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => setSelected(isActive ? null : title)}
                >
                    {isActive ? "Deselect" : "Select"}
                </Button>
            </div>
        </div>
    );
}

// ════════════════════════════════════════════════════════════════════
//  ✅ ZUSTAND VERSION
// ════════════════════════════════════════════════════════════════════

// Level 1: The Page — no state management needed!
function ZustandPage() {
    const { selectedPost } = usePostStore();

    return (
        <div className="space-y-3">
            <ComponentLabel name="PostsPage" level={1} type="zustand" />
            <p className="text-xs text-muted-foreground">
                Store says: <code>selected = &quot;{selectedPost?.title ?? "null"}&quot;</code>
            </p>
            <div className="ml-2 text-xs text-emerald-500">↓ no props passed!</div>
            <ZustandList />
        </div>
    );
}

// Level 2: The List — clean! no props at all
function ZustandList() {
    return (
        <div className="ml-6 space-y-3 border-l-2 border-dashed border-emerald-400/50 pl-4">
            <ComponentLabel name="PostsList" level={2} type="zustand" />
            <p className="text-xs text-emerald-500 font-medium">
                🎉 I don&apos;t receive or pass any state props!
            </p>
            <div className="ml-2 text-xs text-emerald-500">↓ no props passed!</div>
            <div className="space-y-2">
                {fakePosts.map((post) => (
                    <ZustandCard key={post.id} title={post.title} />
                ))}
            </div>
        </div>
    );
}

// Level 3: The Card — grabs what it needs directly from the store
function ZustandCard({ title }: { title: string }) {
    const { selectedPost, openEditForm, closeForm } = usePostStore();
    const isActive = selectedPost?.title === title;

    return (
        <div
            className={`ml-6 rounded-lg border p-3 transition-colors ${isActive ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20" : ""}`}
        >
            <ComponentLabel name="PostCard" level={3} type="zustand" />
            <p className="mt-1 text-xs text-emerald-500">
                ← reads directly from <code>usePostStore()</code>
            </p>
            <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-medium">{title}</span>
                <Button
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() =>
                        isActive
                            ? closeForm()
                            : openEditForm({ id: 0, title, body: "", userId: 1 })
                    }
                >
                    {isActive ? "Deselect" : "Select"}
                </Button>
            </div>
        </div>
    );
}

// ════════════════════════════════════════════════════════════════════
//  Helper components
// ════════════════════════════════════════════════════════════════════

function ComponentLabel({
    name,
    level,
    type,
}: {
    name: string;
    level: number;
    type: "drill" | "zustand";
}) {
    const colors =
        type === "drill"
            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
    return (
        <Badge variant="outline" className={`${colors} font-mono text-xs`}>
            L{level} — &lt;{name} /&gt;
        </Badge>
    );
}

function PropArrow({ label }: { label: string }) {
    return (
        <div className="ml-4 flex items-center gap-2 text-orange-400">
            <ArrowDown className="h-4 w-4" />
            <code className="text-xs">{label}</code>
        </div>
    );
}

// ════════════════════════════════════════════════════════════════════
//  THE PAGE
// ════════════════════════════════════════════════════════════════════

export default function ExamplesPage() {
    return (
        <div className="mx-auto max-w-5xl px-4 py-8">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight">
                    Prop Drilling vs Zustand
                </h1>
                <p className="mt-2 text-muted-foreground">
                    Click &quot;Select&quot; on both sides and watch how state flows differently
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Prop Drilling Side */}
                <Card className="border-orange-200 dark:border-orange-900/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                            ❌ Prop Drilling
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            State flows down through every component, even the ones that
                            don&apos;t need it.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <DrillPage />
                    </CardContent>
                </Card>

                {/* Zustand Side */}
                <Card className="border-emerald-200 dark:border-emerald-900/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <Zap className="h-5 w-5" />
                            Zustand Store
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Components grab what they need directly from the store. No
                            middlemen.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <ZustandPage />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
