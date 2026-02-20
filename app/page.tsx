import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Database, FormInput, ShieldCheck, Layers } from "lucide-react";

// 📌 Landing page — links to the Posts demo and explains the stack.

const techStack = [
  {
    icon: Database,
    title: "TanStack Query",
    description: "Server state management — fetching, caching, and syncing.",
  },
  {
    icon: Layers,
    title: "Zustand",
    description: "Lightweight client state — UI toggles and selections.",
  },
  {
    icon: FormInput,
    title: "React Hook Form",
    description: "Performant forms with minimal re-renders.",
  },
  {
    icon: ShieldCheck,
    title: "Zod",
    description: "Schema validation that generates TypeScript types.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col items-center justify-center gap-12 px-4 py-16 text-center">
      {/* Hero */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Learn Modern React Patterns
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          A hands-on CRUD demo teaching{" "}
          <span className="font-medium text-foreground">TanStack Query</span>,{" "}
          <span className="font-medium text-foreground">Axios</span>,{" "}
          <span className="font-medium text-foreground">Zustand</span>,{" "}
          <span className="font-medium text-foreground">React Hook Form</span>,
          and <span className="font-medium text-foreground">Zod</span>.
        </p>
      </div>

      {/* CTA */}
      <Link href="/posts">
        <Button size="lg" className="gap-2 text-base">
          Open Posts Demo
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>

      {/* Tech Stack Cards */}
      <div className="grid w-full gap-4 sm:grid-cols-2">
        {techStack.map((tech) => (
          <div
            key={tech.title}
            className="flex items-start gap-4 rounded-xl border p-5 text-left transition-colors hover:bg-muted/50"
          >
            <div className="rounded-lg bg-primary/10 p-2.5">
              <tech.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{tech.title}</h3>
              <p className="text-sm text-muted-foreground">
                {tech.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
