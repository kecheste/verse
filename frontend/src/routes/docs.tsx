import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Music4,
  BookOpen,
  Keyboard,
  History,
  Mic2,
  Users,
  Terminal,
  HelpCircle,
  FileText,
  AlertCircle,
  ArrowRight,
  Info,
  ChevronRight,
  Settings,
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/shared/components/theme-toggle";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Documentation — Verse" },
      {
        name: "description",
        content: "Learn how to use the Verse songwriting workspace, collaborative tools, audio uploads, and splits.",
      },
    ],
  }),
  component: DocsPage,
});

const DOC_SECTIONS = [
  {
    id: "getting-started",
    label: "Getting Started",
    icon: BookOpen,
    title: "Getting Started with Verse",
    description: "Learn how to create your first songwriting workspace and set up collaboration.",
    content: (
      <div className="space-y-6">
        <p className="text-base text-muted-foreground leading-relaxed">
          Verse is a collaborative hub built for co-writers, producers, and publishers. By organizing your projects into dedicated **Workspaces**, you can keep all related songs, versions, voice recordings, comments, and split sheets in one easily accessible room.
        </p>
        
        <div className="glass-panel p-6 border-l-4 border-l-primary rounded-xl bg-primary/5 space-y-2">
          <h4 className="font-semibold text-foreground flex items-center gap-2"><Info className="size-4 text-primary" /> Workspace Tip</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Think of a Workspace as a single project room. You can create a workspace for an album, a songwriting camp, or a specific collaboration partner.
          </p>
        </div>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">1. Creating a Workspace</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          From your main dashboard, click on **Create Workspace**. Give it a descriptive name (e.g., "Fall Camp 2026") and optionally add a description.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">2. Inviting Co-Writers</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Open the workspace settings and input your collaborator's email address. Once they accept, they will have real-time access to edit lyrics, leave feedback, and update split sheets.
        </p>
      </div>
    )
  },
  {
    id: "writing-lyrics",
    label: "Songwriting & Chords",
    icon: Keyboard,
    title: "Writing Lyrics & Adding Chords",
    description: "Master the collaborative song canvas, chord notations, and formatting structure.",
    content: (
      <div className="space-y-6">
        <p className="text-base text-muted-foreground leading-relaxed">
          The core of Verse is the **Song Canvas**. It combines clean markdown-like lyric blocks with structured chord notation overlays.
        </p>

        <div className="glass-panel p-5 border-l-4 border-l-blue-400 rounded-xl bg-blue-500/5 space-y-3">
          <h4 className="font-semibold text-foreground flex items-center gap-2"><Info className="size-4 text-blue-400" /> Lyric Structure</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Organize your song into sections (Chorus, Verse 1, Bridge) by clicking **Add Section**. This creates separate, drag-and-drop-friendly modules that can be reordered easily.
          </p>
        </div>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">Adding Chord Overlays</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Chords are written in a dedicated line above the corresponding lyrics. Tap directly above any word in the editor to insert a chord badge (e.g., `Am`, `Fmaj7`, `C/E`). Verse aligns the chords automatically as you resize the screen.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">Real-time Presence</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          When multiple writers are in the song, you will see their avatar cursor highlight the exact line they are currently writing or updating.
        </p>
      </div>
    )
  },
  {
    id: "versioning",
    label: "Lyric Versions",
    icon: History,
    title: "Snapshotting Version History",
    description: "How to save, audit, and compare older versions of your compositions.",
    content: (
      <div className="space-y-6">
        <p className="text-base text-muted-foreground leading-relaxed">
          Songwriting is an iterative process. Verse automatically lets you take snapshots of your compositions so you never feel afraid to rewrite a verse or chorus.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">Taking a Snapshot</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          When you make a significant change, click the **Snapshot** button at the top right of your songwriting canvas. Add a brief changelog title (e.g., "Changed chorus melody structure") to easily find it later.
        </p>

        <div className="glass-panel p-5 border-l-4 border-l-amber-500/80 rounded-xl bg-amber-500/5 space-y-2">
          <h4 className="font-semibold text-foreground flex items-center gap-2"><AlertCircle className="size-4 text-amber-500" /> Audit Trail</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            All snapshots are read-only audits. If you want to revert to an older version, simply view the snapshot history and click **Restore Version** to swap the active canvas contents.
          </p>
        </div>
      </div>
    )
  },
  {
    id: "audio-memos",
    label: "Voice & Audio Memos",
    icon: Mic2,
    title: "Storing Audio & Voice Memos",
    description: "Hum, record, or upload audio references directly into specific sections.",
    content: (
      <div className="space-y-6">
        <p className="text-base text-muted-foreground leading-relaxed">
          Melody ideas often arrive as voice memos. Instead of losing them in chat apps or your phone library, you can upload them directly into the song page.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">Uploading Audio</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Drag and drop audio files (`.mp3`, `.wav`, `.m4a`) into the bottom playback bar, or click **Upload Memo** within any specific section. This links the audio directly to that section.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">BPM & Metronome Sync</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Input your BPM and Time Signature in the playback settings. Verse features a built-in playback speed adjuster so you can slow down complex melodies or pitch up ideas.
        </p>
      </div>
    )
  },
  {
    id: "split-sheets",
    label: "Split Sheets & Publishing",
    icon: Users,
    title: "Tracking Writer Split sheets",
    description: "Agree on percentages and ownership agreements inside the platform.",
    content: (
      <div className="space-y-6">
        <p className="text-base text-muted-foreground leading-relaxed">
          Finalizing split sheets is often the hardest part of a session. Verse integrates this step right inside the songwriter workspace to keep discussions transparent.
        </p>

        <h3 className="text-xl font-bold pt-4 border-b border-border/40 pb-2">Setting Percentages</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Open the **Splits Panel** in the song details section. Here, you can assign songwriting shares to all workspace collaborators. The total must equal exactly 100%.
        </p>

        <div className="glass-panel p-5 border-l-4 border-l-red-500 rounded-xl bg-red-500/5 space-y-2">
          <h4 className="font-semibold text-foreground flex items-center gap-2"><Lock className="size-4 text-red-500" /> Locking Splits</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Once splits are finalized, the workspace administrator can lock the sheet. Once locked, splits cannot be changed without consensus or admin unlock, providing a clean audit trail.
          </p>
        </div>
      </div>
    )
  }
];

function DocsPage() {
  const [activeSection, setActiveSection] = useState(DOC_SECTIONS[0].id);

  const currentSection = DOC_SECTIONS.find((s) => s.id === activeSection) || DOC_SECTIONS[0];

  return (
    <div className="min-h-dvh bg-background relative overflow-hidden flex flex-col">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/8 blur-[120px] animate-blob mix-blend-screen" />
        <div className="absolute bottom-[-15%] right-[-15%] w-[55vw] h-[55vw] rounded-full bg-primary/10 blur-[140px] animate-blob mix-blend-screen" style={{ animationDelay: "4s" }} />
        <div className="absolute inset-0 grid-noise opacity-20" />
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
            <Link to="/features" className="hover:text-foreground transition-colors">Features</Link>
            <Link to="/docs" className="text-foreground font-semibold">Docs</Link>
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

      {/* Main Documentation Wrapper */}
      <main className="relative z-10 pt-32 pb-24 flex-1 flex justify-center px-6 md:px-12">
        <div className="w-full max-w-screen-2xl flex flex-col lg:flex-row gap-10 mt-8">
          
          {/* Sidebar Nav */}
          <aside className="w-full lg:w-72 shrink-0 flex flex-col gap-2">
            <div className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground/60 px-3 mb-2">Documentation</div>
            <nav className="flex flex-col gap-1.5" aria-label="Sidebar">
              {DOC_SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = section.id === activeSection;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "glass-panel hover:bg-surface/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1 truncate">{section.label}</span>
                    <ChevronRight className={`size-3.5 transition-transform duration-200 ${isActive ? "rotate-90" : "opacity-50"}`} />
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Doc Content Area */}
          <section className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.article
                key={currentSection.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="glass-panel p-8 md:p-12 rounded-3xl border-border/50 bg-background/50 space-y-6"
              >
                <div className="space-y-2 border-b border-border/30 pb-6">
                  <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-foreground">
                    {currentSection.title}
                  </h1>
                  <p className="text-base text-muted-foreground">
                    {currentSection.description}
                  </p>
                </div>

                <div className="prose prose-invert max-w-none">
                  {currentSection.content}
                </div>
              </motion.article>
            </AnimatePresence>
          </section>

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
            <Link to="/features" className="hover:text-foreground transition-colors">Features</Link>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <p className="text-xs md:text-sm">© {new Date().getFullYear()} Verse. Made for the people in the room.</p>
        </div>
      </footer>
    </div>
  );
}
