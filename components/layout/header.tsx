"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

// 📌 A simple header component for navigation.
// In a real app, you'd add auth buttons, theme toggle, etc.

export default function Header() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
                {/* Logo / Brand */}
                <Link href="/" className="flex items-center gap-2 font-semibold">
                    <Zap className="h-5 w-5 text-primary" />
                    <span>TanStack Demo</span>
                </Link>

                {/* Nav Links */}
                <nav className="flex items-center gap-6 text-sm font-medium">
                    <Link
                        href="/posts"
                        className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                        Posts
                    </Link>
                    <Link
                        href="/examples"
                        className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                        Examples
                    </Link>
                </nav>
            </div>
        </header>
    );
}
