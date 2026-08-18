import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Music4,
  GitBranch,
  MessageSquareQuote,
  Mic2,
  Users,
  Sparkles,
  Layers,
  ArrowRight,
  FileCode,
  Download,
  Share2,
  Cpu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/shared/components/theme-toggle";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — Verse" },
      {
        name: "description",
        content: "Explore the advanced songwriting, collaboration, and audio tools built into Verse.",
      },
    ],
  }),
  component: FeaturesPage,
});

const DETAILED_FEATURES = [
  {
    icon: GitBranch,
    title: "Version Control for Lyrics",
    description: "Never lose a great line again. Create snapshot versions of your lyrics with tags and summaries, then compare variations side-by-side to trace the evolution of your song.",
    badge: "Creative Control"
  },
  {
    icon: Mic2,
    title: "Integrated Audio & Voice Memos",
    description: "Upload phone voice memos, hums, and rough mixes directly into your songwriting workspace. Link audio takes to specific sections so your references stay right where they belong.",
    badge: "Media Hub"
  },
  {
    icon: MessageSquareQuote,
    title: "Contextual Commenting",
    description: "Leave comments on specific verses, lines, or chords. Threaded discussions let writers and producers debate lyric flow, arrangement tweaks, and chord changes inline.",
    badge: "Collaboration"
  },
  {
    icon: Users,
    title: "Built-In split Sheets",
    description: "Agree on song percentages early. Track contributions, edit writer splits dynamically inside the song canvas, and finalize agreements while the session details are still fresh.",
    badge: "Publishing & Legal"
  },
  {
    icon: Cpu,
    title: "Scale & Key Signature Helpers",
    description: "Never get stuck on music theory. The built-in assistant detects chord scales, suggests key changes, and ensures your compositions align to accurate key signatures and BPM ranges.",
    badge: "Smart Assistant"
  },
  {
    icon: Download,
    title: "Export & Delivery Options",
    description: "Instantly export your compositions to clean PDFs, markdown chord sheets, or standard MIDI formats, ready to send to labels, vocalists, or your favorite DAW.",
    badge: "Integrations"
  }
];

function FeaturesPage() {
  return (
    <div className="min-h-dvh bg-background relative overflow-hidden flex flex-col">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[55vw] h-[55vw] rounded-full bg-primary/8 blur-[130px] animate-blob mix-blend-screen" />
        <div className="absolute bottom-[-15%] right-[-15%] w-[60vw] h-[60vw] rounded-full bg-primary/10 blur-[150px] animate-blob mix-blend-screen" style={{ animationDelay: "3s" }} />
        <div className="absolute inset-0 grid-noise opacity-30" />
      </div>

      {/* Floating Header */}
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 md:px-8">
        <header className="flex h-16 w-full max-w-screen-2xl items-center gap-6 px-6 glass-panel rounded-full shadow-lg shadow-black/10">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold shrink-0">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Music4 className="size-4" aria-hidden="true" />
            </span>
            Verse
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground ml-6">
            <Link to="/features" className="text-foreground font-semibold">Features</Link>
            <Link to="/docs" className="hover:text-foreground transition-colors">Docs</Link>
          </nav>
          <nav className="ml-auto flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="hidden sm:flex rounded-full" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
            <Button size="sm" className="rounded-full px-5" asChild>
              <Link to="/register">Start writing</Link>
            </Button>
          </nav>
        </header>
      </div>

      {/* Main Content */}
      <main className="relative z-10 pt-36 pb-24 flex-1 flex flex-col items-center px-6 md:px-12">
        <div className="w-full max-w-screen-2xl">
          
          {/* Page Hero */}
          <div className="text-center max-w-3xl mx-auto mt-12 mb-20 space-y-4">
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight">
              Designed for the modern <span className="text-gradient-brand">songwriting flow</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Ditch the scattered voice memos, notes, and chat rooms. Verse brings every element of your songwriting process into a unified, secure canvas.
            </p>
          </div>

          {/* Grid Layout of Features */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-24">
            {DETAILED_FEATURES.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="glass-panel p-8 flex flex-col justify-between hover:bg-surface/50 hover:shadow-xl transition-all duration-300 rounded-2xl group"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                      <feature.icon className="size-6" />
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Feature Showcase Banner */}
          <div className="glass-panel border-border/50 overflow-hidden rounded-3xl p-8 md:p-16 flex flex-col lg:flex-row items-center gap-12 bg-gradient-to-br from-surface/20 to-primary/5">
            <div className="space-y-6 lg:w-1/2">
              <div className="inline-flex items-center gap-1.5 text-primary text-xs uppercase font-bold tracking-widest bg-primary/10 px-3 py-1 rounded-full">
                <Sparkles className="size-3" /> Real-time sync
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight">Co-write live from anywhere in the world</h2>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                Whether you are in the same studio room or halfway across the globe, edit lyrics, adjust chord blocks, drop voice recordings, and debate changes in real-time with zero latency.
              </p>
              <div className="flex items-center gap-4">
                <Button className="rounded-full shadow-lg shadow-primary/20" asChild>
                  <Link to="/register">Create Your Workspace</Link>
                </Button>
                <Link to="/docs" className="text-sm font-semibold hover:text-primary flex items-center gap-1.5 transition-colors">
                  Read documentation <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
            
            {/* Visual illustration of co-writing sync */}
            <div className="lg:w-1/2 w-full flex flex-col gap-3">
              <div className="glass-panel p-4 rounded-xl border-border/30 bg-background/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400">AJ</div>
                  <div>
                    <div className="font-semibold">Alex James</div>
                    <div className="text-muted-foreground text-[10px]">Editing Chorus</div>
                  </div>
                </div>
                <div className="text-primary font-mono bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase font-bold">1m ago</div>
              </div>
              <div className="glass-panel p-4 rounded-xl border-border/30 bg-background/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center font-bold text-yellow-500">SM</div>
                  <div>
                    <div className="font-semibold">Sara Miller</div>
                    <div className="text-muted-foreground text-[10px]">Added audio Hum_V2.mp3</div>
                  </div>
                </div>
                <div className="text-primary font-mono bg-primary/10 border border-primary/20 px-2 py-0.5 rounded uppercase font-bold">Just now</div>
              </div>
            </div>
          </div>

        </div>
      </main>

      <footer className="border-t border-border/50 glass-panel border-x-0 border-b-0 rounded-none bg-surface/10 mt-auto">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-6 py-12 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Music4 className="size-4.5" aria-hidden="true" />
            </span>
            Verse
          </div>
          <div className="flex gap-8 font-medium">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link to="/docs" className="hover:text-foreground transition-colors">Docs</Link>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <p className="text-xs md:text-sm">© {new Date().getFullYear()} Verse. Made for the people in the room.</p>
        </div>
      </footer>
    </div>
  );
}
