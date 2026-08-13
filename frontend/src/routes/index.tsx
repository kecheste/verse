import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, GitBranch, Mic2, MessageSquareQuote, Music4, Users } from "lucide-react";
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

function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-6">
        <span className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Music4 className="size-4" aria-hidden="true" />
          </span>
          Verse
        </span>
        <nav className="ml-auto flex items-center gap-2" aria-label="Main">
          <ThemeToggle />
          <Button variant="ghost" size="sm" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/register">Start writing</Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 grid-noise" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-3xl space-y-6"
            >
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Songwriting workspace
              </p>
              <h1 className="font-display text-4xl leading-[1.05] md:text-6xl">
                <span className="text-gradient-brand">Write the song together,</span>
                <br />
                keep every take in one place.
              </h1>
              <p className="max-w-xl text-base text-muted-foreground md:text-lg">
                Verse is the room where lyrics, versions, voice memos, comments and splits live side
                by side — so co-writing stops living in a group chat.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button size="lg" asChild>
                  <Link to="/register">
                    Create your workspace
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/login">Explore the demo</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((feature, index) => (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="surface-panel space-y-3 p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold">{feature.title}</h2>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-8 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Verse</p>
          <p>Made for the people in the room.</p>
        </div>
      </footer>
    </div>
  );
}
