import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Music4 } from "lucide-react";
import { ThemeToggle } from "@/shared/components/theme-toggle";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-surface p-12 lg:flex">
        <div className="absolute inset-0 grid-noise opacity-60" aria-hidden="true" />
        <Link
          to="/"
          className="relative flex items-center gap-2 font-display text-lg font-semibold"
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Music4 className="size-4" aria-hidden="true" />
          </span>
          Verse
        </Link>
        <div className="relative max-w-md space-y-4">
          <p className="font-display text-3xl leading-tight text-gradient-brand">
            Every draft, every take, every idea — in one room.
          </p>
          <p className="text-sm text-muted-foreground">
            Verse keeps lyrics, versions, comments and audio ideas together so co-writing never
            lives in a group chat again.
          </p>
        </div>
        <p className="relative text-xs text-muted-foreground">
          Built for songwriters, producers and everyone in the room.
        </p>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-6">
          <Link to="/" className="flex items-center gap-2 font-display font-semibold lg:invisible">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Music4 className="size-4" aria-hidden="true" />
            </span>
            Verse
          </Link>
          <ThemeToggle />
        </div>

        <main className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-sm space-y-8">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold">{title}</h1>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {children}
            {footer ? <div className="text-sm text-muted-foreground">{footer}</div> : null}
          </div>
        </main>
      </div>
    </div>
  );
}
