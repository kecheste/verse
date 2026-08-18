import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  GitBranch,
  Mic2,
  MessageSquareQuote,
  Music4,
  Users,
  Star,
  Play,
  Volume2,
  MessageSquare,
  Plus,
  ChevronDown,
  Lock,
  Sparkles,
  Layers,
  History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/shared/components/theme-toggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Verse — The songwriting workspace for co-writers" },
      {
        name: "description",
        content:
          "Verse keeps lyrics, versions, audio ideas and feedback in one collaborative workspace for songwriters and producers.",
      },
      { property: "og:title", content: "Verse — The songwriting workspace for co-writers" },
      {
        property: "og:description",
        content:
          "Verse keeps lyrics, versions, audio ideas and feedback in one collaborative workspace for songwriters and producers.",
      },
    ],
  }),
  component: LandingPage,
});

const FEATURES = [
  {
    icon: GitBranch,
    title: "Versions that tell the story",
    description:
      "Snapshot every lyric rewrite with a label and summary, then compare where the song turned.",
  },
  {
    icon: MessageSquareQuote,
    title: "Feedback in context",
    description:
      "Threaded comments live beside the verse they're about — resolve them when the line lands.",
  },
  {
    icon: Mic2,
    title: "Voice memos that stay found",
    description: "Hums, riffs and phone takes attached to the song instead of lost in a chat.",
  },
  {
    icon: Users,
    title: "Splits agreed early",
    description:
      "Track contributions and percentages while everyone still remembers who wrote what.",
  },
];

const FAQS = [
  {
    question: "How does co-writing collaboration work in Verse?",
    answer: "Verse is built from the ground up for real-time collaboration. When you share a workspace with your co-writers, you can all edit lyrics simultaneously, hum and upload audio memos directly into specific sections, leave inline comments, and agree on song splits in a shared dashboard."
  },
  {
    question: "Can I compare older versions of my lyrics?",
    answer: "Yes. Verse has a built-in version system designed specifically for creative writing. You can take snapshot versions of your lyrics with customized summaries (e.g. 'Changed chorus flow' or 'Alternative bridge idea') and compare them side-by-side at any time."
  },
  {
    question: "Where are my audio and voice memos stored?",
    answer: "All audio files and voice recordings are securely stored in our cloud storage buckets and associated directly with the corresponding songs. No more digging through chat apps or phone storage to find that melody idea from last week."
  },
  {
    question: "Is there a free trial or demo mode?",
    answer: "Absolutely! You can sign up for a free account instantly to try out all key songwriting features, or explore our interactive demo to experience the collaborative workspace before inviting your co-writers."
  }
];

function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="min-h-dvh bg-background relative overflow-hidden flex flex-col">
      {/* Dynamic Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-15%] w-[60vw] h-[60vw] rounded-full bg-primary/10 blur-[130px] animate-blob mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55vw] h-[55vw] rounded-full bg-primary/8 blur-[160px] animate-blob mix-blend-screen" style={{ animationDelay: '2.5s' }} />
        <div className="absolute top-[35%] left-[55%] w-[45vw] h-[45vw] rounded-full bg-primary/12 blur-[110px] animate-blob mix-blend-screen" style={{ animationDelay: '5s' }} />
        <div className="absolute inset-0 grid-noise opacity-30" />
      </div>

      {/* Floating Glass Header - Pill Style */}
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 md:px-8">
        <header className="flex h-16 w-full max-w-screen-2xl items-center gap-6 px-6 glass-panel rounded-full shadow-lg shadow-black/10">
          <span className="flex items-center gap-2 font-display text-lg font-semibold shrink-0">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Music4 className="size-4" aria-hidden="true" />
            </span>
            Verse
          </span>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground ml-6">
            <Link to="/features" className="hover:text-foreground transition-colors">Features</Link>
            <a href="#preview" className="hover:text-foreground transition-colors">Workspace</a>
            <Link to="/docs" className="hover:text-foreground transition-colors">Docs</Link>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>
          <nav className="ml-auto flex items-center gap-3 shrink-0" aria-label="Main">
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

      <main className="relative z-10 pt-36 flex-1 flex flex-col items-center">
        {/* Hero Section */}
        <section className="relative w-full px-6 md:px-12 pt-12 md:pt-20 pb-16 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-full max-w-screen-xl space-y-6 flex flex-col items-center"
          >
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/8 px-4 py-1.5 text-xs md:text-sm font-medium text-primary backdrop-blur-md">
              <Sparkles className="mr-2 size-3.5 animate-pulse" />
              The professional collaborative platform for songwriters
            </div>
            <h1 className="font-display text-5xl leading-[1.05] md:text-7xl lg:text-8xl tracking-tight max-w-5xl">
              <span className="text-gradient-brand font-semibold">Write the song together,</span>
              <br />
              keep every take in one place.
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground md:text-xl leading-relaxed">
              Verse is a premium workspace where lyrics, chords, version histories, voice memos, and comments live side-by-side. Ditch the chaotic group chats and messy note folders.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Button size="lg" className="h-14 px-8 text-base shadow-xl shadow-primary/20 rounded-full" asChild>
                <Link to="/register">
                  Create your workspace
                  <ArrowRight className="ml-2 size-5" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-base glass-panel border-border/50 rounded-full hover:bg-surface/50" asChild>
                <Link to="/login">Explore the demo</Link>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Studio Brand Bar */}
        <section className="w-full px-6 md:px-12 pb-16 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground/60 mb-6">Loved by songwriters and producers worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-6 opacity-40 grayscale hover:grayscale-0 transition-all duration-300">
            <span className="font-display text-lg font-bold tracking-wider">CAPITOL STUDIO</span>
            <span className="font-display text-lg font-bold tracking-widest">INTERSCOPE</span>
            <span className="font-display text-lg font-bold tracking-wider">ATLANTIC RECORDINGS</span>
            <span className="font-display text-lg font-bold tracking-widest">SONY MUSIC</span>
          </div>
        </section>

        {/* Product Workspace Mockup */}
        <section id="preview" className="w-full px-4 md:px-12 py-16 flex justify-center">
          <div className="w-full max-w-screen-2xl">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">The canvas for collaborative creation</h2>
              <p className="mt-3 text-base md:text-lg text-muted-foreground">All your creative tools, organized in a beautiful, unified workspace.</p>
            </div>
            
            {/* The interactive-looking UI container */}
            <div className="glass-panel border-border/60 rounded-2xl shadow-2xl overflow-hidden aspect-[16/10] min-h-[450px] flex flex-col bg-background/40">
              {/* Mock Window Header */}
              <div className="h-12 border-b border-border/50 px-4 flex items-center gap-3 bg-surface/30">
                <div className="flex gap-1.5 shrink-0">
                  <div className="size-3 rounded-full bg-red-500/20 border border-red-500/30" />
                  <div className="size-3 rounded-full bg-yellow-500/20 border border-yellow-500/30" />
                  <div className="size-3 rounded-full bg-green-500/20 border border-green-500/30" />
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground/80 bg-background/50 border border-border/50 px-3 py-1 rounded-md mx-auto">
                  <Music4 className="size-3 text-primary" />
                  <span>projects / workspaces / <strong>Tizita — Workspace</strong></span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="size-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-[10px] font-bold text-primary">A</div>
                  <div className="size-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-[10px] font-bold text-blue-400">-3</div>
                </div>
              </div>

              {/* Mock Workspace Content */}
              <div className="flex-1 flex min-h-0">
                {/* Left pane: tracks / lyrics list */}
                <div className="w-60 border-r border-border/50 p-4 hidden lg:flex flex-col gap-4 bg-surface/10 shrink-0">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-2">Songs</div>
                    <div className="bg-primary/10 border border-primary/20 text-primary text-sm px-3 py-2 rounded-lg flex items-center justify-between">
                      <span className="font-medium truncate">Tizita (A minor)</span>
                      <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded uppercase font-bold">Draft</span>
                    </div>
                    <div className="text-muted-foreground/80 hover:bg-surface/30 text-sm px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-between">
                      <span className="truncate">Midnight Jam</span>
                      <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded uppercase font-bold">Idea</span>
                    </div>
                  </div>
                  <div className="space-y-1 mt-2">
                    <div className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-2">Versions</div>
                    <div className="text-muted-foreground/80 text-xs px-3 py-2 rounded-lg hover:bg-surface/30 transition-colors flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><History className="size-3" /> v2 - Chorus Redux</span>
                      <span className="text-[10px] text-muted-foreground/50">Today</span>
                    </div>
                    <div className="text-muted-foreground/80 text-xs px-3 py-2 rounded-lg hover:bg-surface/30 transition-colors flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><History className="size-3" /> v1 - Original Hum</span>
                      <span className="text-[10px] text-muted-foreground/50">Yesterday</span>
                    </div>
                  </div>
                </div>

                {/* Middle pane: composition editing */}
                <div className="flex-1 p-6 flex flex-col min-w-0 bg-background/10">
                  {/* Lyric header */}
                  <div className="flex items-center justify-between border-b border-border/40 pb-4 mb-6">
                    <div>
                      <h3 className="text-2xl font-serif font-bold">Tizita</h3>
                      <p className="text-xs text-muted-foreground">Tempo: 68 BPM | Key: A minor</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="h-8 rounded-full border-border/50 text-xs gap-1.5 bg-background/50">
                        <Volume2 className="size-3.5 text-primary" /> Audio hum_v2.mp3
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 rounded-full border-border/50 text-xs gap-1.5 bg-background/50">
                        <Plus className="size-3" /> Chord
                      </Button>
                    </div>
                  </div>

                  {/* Lyrics & Chords list */}
                  <div className="flex-1 overflow-y-auto space-y-8 pr-2">
                    <div className="space-y-4 relative">
                      <div className="text-xs uppercase tracking-widest text-primary/60 font-semibold bg-primary/5 border border-primary/10 rounded px-2.5 py-1 w-max">Chorus</div>
                      
                      {/* Line 1 */}
                      <div className="space-y-1.5">
                        <div className="flex gap-8 text-[11px] font-mono text-harmony/80 font-semibold h-4 pl-1">
                          <span className="hover:text-harmony transition-colors cursor-pointer">Am</span>
                          <span className="ml-16 hover:text-harmony transition-colors cursor-pointer">Dm</span>
                        </div>
                        <p className="text-base md:text-lg font-medium pl-1 text-foreground/90 leading-relaxed">
                          I walk these empty rooms seeking some release,
                        </p>
                      </div>

                      {/* Line 2 */}
                      <div className="space-y-1.5">
                        <div className="flex gap-8 text-[11px] font-mono text-harmony/80 font-semibold h-4 pl-1">
                          <span className="ml-8 hover:text-harmony transition-colors cursor-pointer">G</span>
                          <span className="ml-20 hover:text-harmony transition-colors cursor-pointer">C</span>
                        </div>
                        <p className="text-base md:text-lg font-medium pl-1 text-foreground/90 leading-relaxed relative">
                          Where the echo of your laughter brings me to my knees.
                          <span className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs px-2 py-0.5 rounded-full">
                            <span className="size-1.5 rounded-full bg-blue-400 animate-ping" />
                            Sara is writing
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="text-xs uppercase tracking-widest text-muted-foreground/60 font-semibold bg-surface/30 border border-border/30 rounded px-2.5 py-1 w-max">Verse 1</div>
                      <div className="space-y-1.5">
                        <div className="flex gap-8 text-[11px] font-mono text-harmony/40 font-semibold h-4 pl-1">
                          <span>F</span>
                          <span className="ml-16">E7</span>
                        </div>
                        <p className="text-base md:text-lg font-medium pl-1 text-foreground/70 leading-relaxed">
                          Shadows stretch across the floor, the night begins to crawl...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right pane: comments & splits */}
                <div className="w-80 border-l border-border/50 p-4 hidden xl:flex flex-col gap-4 bg-surface/10 shrink-0">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-1">Comments</div>
                    <div className="glass-panel p-3 border-border/40 rounded-xl space-y-2 text-xs bg-background/50">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-blue-400" /> Sara Miller
                        </span>
                        <span className="text-[10px] text-muted-foreground">10m ago</span>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">Should we swap the Dm in the chorus to an Fmaj7? It might give it a warmer feel.</p>
                      <div className="flex gap-2 justify-end pt-1">
                        <Button size="xs" variant="ghost" className="h-6 px-2 text-[10px] rounded-md">Resolve</Button>
                        <Button size="xs" className="h-6 px-2 text-[10px] rounded-md">Reply</Button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mt-2">
                    <div className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-1">Co-writer Splits</div>
                    <div className="glass-panel p-4 border-border/40 rounded-xl bg-background/50 space-y-3">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>You (Alex)</span>
                          <span className="font-mono">50%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: '50%' }} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>Sara Miller</span>
                          <span className="font-mono">30%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-blue-400" style={{ width: '30%' }} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>Marcus Vance</span>
                          <span className="font-mono">20%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-500" style={{ width: '20%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mock Playback Bar */}
              <div className="h-14 border-t border-border/50 px-6 flex items-center justify-between bg-surface/30 shrink-0">
                <div className="flex items-center gap-3">
                  <Button size="icon" className="size-8 rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/20">
                    <Play className="size-4 fill-current ml-0.5" />
                  </Button>
                  <div className="hidden sm:block">
                    <div className="text-xs font-semibold">Tizita_memo_v2.wav</div>
                    <div className="text-[10px] text-muted-foreground">0:45 / 2:30</div>
                  </div>
                </div>
                <div className="flex-1 max-w-md mx-6 hidden md:block">
                  <div className="h-1 bg-border/80 rounded-full relative">
                    <div className="absolute top-0 bottom-0 left-0 bg-primary w-[30%] rounded-full" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-[30%] size-2.5 rounded-full bg-primary ring-2 ring-background shadow" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-xs font-mono bg-background/50 border border-border/50 px-2.5 py-1 rounded">4/4</div>
                  <div className="text-xs font-mono bg-background/50 border border-border/50 px-2.5 py-1 rounded">68 BPM</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section id="features" className="w-full px-6 md:px-12 py-20">
          <div className="mx-auto w-full max-w-screen-2xl">
            <div className="mb-16 max-w-3xl">
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">Everything you need for the perfect session.</h2>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">Built by industry songwriters to bridge the gap between ideas, audio memos, and legal splits.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature, index) => (
                <motion.article
                  key={feature.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="glass-panel space-y-4 p-8 hover:bg-surface/50 transition-all duration-300 rounded-2xl"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <feature.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">{feature.description}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="w-full px-6 md:px-12 py-20 bg-surface/5 border-y border-border/30">
          <div className="mx-auto w-full max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">Frequently Asked Questions</h2>
              <p className="mt-4 text-lg text-muted-foreground">Got questions? We've got answers.</p>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq, index) => (
                <div
                  key={index}
                  className="glass-panel border-border/40 overflow-hidden rounded-2xl transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-6 text-left font-medium text-lg text-foreground hover:text-primary transition-colors focus:outline-none"
                    aria-expanded={activeFaq === index}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`size-5 text-muted-foreground transition-transform duration-300 ${
                        activeFaq === index ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {activeFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="p-6 pt-0 border-t border-border/20 text-muted-foreground text-base leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="w-full px-6 md:px-12 py-24 flex justify-center">
          <div className="w-full max-w-screen-xl">
            <div className="glass-panel border-border/50 relative overflow-hidden p-10 md:p-20 rounded-3xl text-center space-y-8 shadow-2xl bg-gradient-to-br from-surface/20 to-primary/5">
              <div className="absolute inset-0 grid-noise opacity-20 pointer-events-none" />
              <div className="relative z-10 max-w-3xl mx-auto space-y-6">
                <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight">Stop losing your best ideas.</h2>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                  Take collaboration out of WhatsApp and notes app. Keep your lyrics, versions, memos, and split percentages in one single secure room.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-4">
                  <Button size="lg" className="h-14 px-8 text-base shadow-xl shadow-primary/20 rounded-full" asChild>
                    <Link to="/register">Create Your Workspace</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base glass-panel border-border/50 rounded-full hover:bg-surface/50" asChild>
                    <Link to="/login">Explore the Demo</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/50 glass-panel border-x-0 border-b-0 rounded-none bg-surface/10">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-6 py-12 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Music4 className="size-4.5" aria-hidden="true" />
            </span>
            Verse
          </div>
          <div className="flex gap-8 font-medium">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <p className="text-xs md:text-sm">© {new Date().getFullYear()} Verse. Made for the people in the room.</p>
        </div>
      </footer>
    </div>
  );
}
