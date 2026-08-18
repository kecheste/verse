import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Music4, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/shared/components/theme-toggle";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="relative min-h-dvh bg-background flex overflow-hidden">
      {/* Dynamic Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/10 blur-[130px] animate-blob mix-blend-screen" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/8 blur-[150px] animate-blob mix-blend-screen" style={{ animationDelay: '3s' }} />
        <div className="absolute inset-0 grid-noise opacity-20" />
      </div>

      <div className="grid w-full lg:grid-cols-2 relative z-10">
        {/* Left Info Panel (Frosted Sidebar) */}
        <div className="relative hidden flex-col justify-between p-12 lg:flex glass-panel border-y-0 border-l-0 rounded-none bg-surface/10 backdrop-blur-lg">
          <Link
            to="/"
            className="relative flex items-center gap-2.5 font-display text-lg font-semibold w-max"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Music4 className="size-4" aria-hidden="true" />
            </span>
            Verse
          </Link>
          
          <div className="relative max-w-md space-y-6">
            <div className="inline-flex items-center gap-1.5 text-primary text-xs uppercase font-bold tracking-widest bg-primary/10 px-3 py-1 rounded-full w-max">
              <Sparkles className="size-3" /> Co-writing workspace
            </div>
            <h2 className="font-display text-4xl font-bold leading-[1.1] text-gradient-brand">
              Every draft, every take, every idea — in one room.
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed">
              Verse keeps lyrics, versions, comments, and voice recordings side-by-side, so you can focus entirely on the session.
            </p>
          </div>
          
          <p className="relative text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} Verse. Built for the people in the room.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col min-w-0">
          <div className="flex items-center justify-between p-6">
            <Link to="/" className="flex items-center gap-2 font-display font-semibold lg:invisible">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Music4 className="size-4" aria-hidden="true" />
              </span>
              Verse
            </Link>
            <ThemeToggle />
          </div>

          <main className="flex flex-1 items-center justify-center px-4 md:px-8 pb-16">
            <div className="w-full max-w-md glass-panel p-8 md:p-12 rounded-2xl shadow-xl shadow-black/10 space-y-8 bg-background/30">
              <div className="space-y-2">
                <h1 className="text-3xl font-display font-bold tracking-tight">{title}</h1>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
              
              <div className="space-y-6">
                {children}
              </div>
              
              {footer ? (
                <div className="text-sm text-muted-foreground/80 border-t border-border/30 pt-6 mt-4">
                  {footer}
                </div>
              ) : null}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
