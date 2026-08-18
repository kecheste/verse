import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Wrench,
  Activity,
  Sparkles,
  Music,
  Plus,
  RefreshCw,
  HelpCircle,
  Hash
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/shared/components/page-header";

export const Route = createFileRoute("/app/toolkit")({
  head: () => ({
    meta: [
      { title: "Creator Toolkit — Verse" },
      { name: "description", content: "Interactive tools for songwriters including BPM Tap Tempo and Diatonic Chord Finders." },
    ],
  }),
  component: CreatorToolkitPage,
});

// Chords builder theory dictionary
const DIATONIC_CHORDS: Record<string, Record<string, string[]>> = {
  C: {
    major: ["C", "Dm", "Em", "F", "G", "Am", "Bdim"],
    minor: ["Cm", "Ddim", "Eb", "Fm", "Gm", "Ab", "Bb"]
  },
  "C#": {
    major: ["C#", "D#m", "E#m", "F#", "G#", "A#m", "B#dim"],
    minor: ["C#m", "D#dim", "E", "F#m", "G#m", "A", "B"]
  },
  D: {
    major: ["D", "Em", "F#m", "G", "A", "Bm", "C#dim"],
    minor: ["Dm", "Edim", "F", "Gm", "Am", "Bb", "C"]
  },
  Eb: {
    major: ["Eb", "Fm", "Gm", "Ab", "Bb", "Cm", "Ddim"],
    minor: ["Ebm", "Fdim", "Gb", "Abm", "Bbm", "Cb", "Db"]
  },
  E: {
    major: ["E", "F#m", "G#m", "A", "B", "C#m", "D#dim"],
    minor: ["Em", "F#dim", "G", "Am", "Bm", "C", "D"]
  },
  F: {
    major: ["F", "Gm", "Am", "Bb", "C", "Dm", "Edim"],
    minor: ["Fm", "Gdim", "Ab", "Bbm", "Cm", "Db", "Eb"]
  },
  "F#": {
    major: ["F#", "G#m", "A#m", "B", "C#", "D#m", "E#dim"],
    minor: ["F#m", "G#dim", "A", "Bm", "C#m", "D", "E"]
  },
  G: {
    major: ["G", "Am", "Bm", "C", "D", "Em", "F#dim"],
    minor: ["Gm", "Adim", "Bb", "Cm", "Dm", "Eb", "F"]
  },
  Ab: {
    major: ["Ab", "Bbm", "Cm", "Db", "Eb", "Fm", "Gdim"],
    minor: ["Abm", "Bbdim", "Cb", "Dbm", "Ebm", "Fb", "Gb"]
  },
  A: {
    major: ["A", "Bm", "C#m", "D", "E", "F#m", "G#dim"],
    minor: ["Am", "Bdim", "C", "Dm", "Em", "F", "G"]
  },
  Bb: {
    major: ["Bb", "Cm", "Dm", "Eb", "F", "Gm", "Adim"],
    minor: ["Bbm", "Cdim", "Db", "Ebm", "Fm", "Gb", "Ab"]
  },
  B: {
    major: ["B", "C#m", "D#m", "E", "F#", "G#m", "A#dim"],
    minor: ["Bm", "C#dim", "D", "Em", "F#m", "G", "A"]
  }
};

function CreatorToolkitPage() {
  // ── BPM Tap Tempo State ──────────────────────────────
  const [taps, setTaps] = useState<number[]>([]);
  const [bpm, setBpm] = useState<number | null>(null);

  const handleTap = () => {
    const now = Date.now();
    const newTaps = [...taps, now].filter((t) => now - t < 3000); // Only keep taps in last 3s
    setTaps(newTaps);

    if (newTaps.length > 1) {
      // Calculate intervals
      const intervals = [];
      for (let i = 1; i < newTaps.length; i++) {
        intervals.push(newTaps[i] - newTaps[i - 1]);
      }
      const avgInterval = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
      const calculatedBpm = Math.round(60000 / avgInterval);
      setBpm(calculatedBpm);
    }
  };

  const resetTap = () => {
    setTaps([]);
    setBpm(null);
  };

  // ── Chord Finder State ──────────────────────────────
  const [root, setRoot] = useState("C");
  const [scale, setScale] = useState("major");

  const chordList = DIATONIC_CHORDS[root]?.[scale] || DIATONIC_CHORDS["C"]["major"];

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Songwriting tools"
        title="Creator Toolkit"
        description="Diatonic chord scales reference and tap tempo detector to help you write songs in style."
      />

      <div className="grid gap-8 md:grid-cols-2">
        {/* Widget 1: BPM Tap Tempo */}
        <div className="glass-panel p-6 rounded-2xl bg-surface/30 border-border/50 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-border/20 pb-3">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Activity className="size-4 text-primary" /> BPM Tap Tempo
            </h3>
            {taps.length > 0 && (
              <Button variant="ghost" size="xs" onClick={resetTap} className="h-6 rounded-lg text-muted-foreground">
                <RefreshCw className="size-3 mr-1" /> Reset
              </Button>
            )}
          </div>

          <div className="flex flex-col items-center justify-center py-6 gap-4">
            <div className="text-center">
              <div className="text-5xl font-mono font-bold text-foreground">
                {bpm ? `${bpm}` : "—"}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {taps.length > 0 ? `Tapped ${taps.length} times` : "Tap to start tracking tempo"}
              </div>
            </div>

            <button
              onClick={handleTap}
              className="w-40 h-40 rounded-full bg-primary/10 border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/20 active:scale-95 transition-all duration-100 flex items-center justify-center font-semibold text-primary font-display text-lg uppercase tracking-wider select-none shadow shadow-primary/5 focus:outline-none"
            >
              Tap Tempo
            </button>
          </div>
        </div>

        {/* Widget 2: Chord scale Finder */}
        <div className="glass-panel p-6 rounded-2xl bg-surface/30 border-border/50 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-border/20 pb-3">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Music className="size-4 text-primary" /> Diatonic Chord Finder
            </h3>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex gap-4">
              <div className="grid gap-1.5 flex-1">
                <label className="text-xs font-semibold text-muted-foreground">Root Key</label>
                <Select value={root} onValueChange={setRoot}>
                  <SelectTrigger className="rounded-xl bg-background/50 border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(DIATONIC_CHORDS).map((k) => (
                      <SelectItem key={k} value={k}>{k}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-1.5 flex-1">
                <label className="text-xs font-semibold text-muted-foreground">Scale</label>
                <Select value={scale} onValueChange={setScale}>
                  <SelectTrigger className="rounded-xl bg-background/50 border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="major">Major (Ionian)</SelectItem>
                    <SelectItem value="minor">Natural Minor (Aeolian)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Diatonic Scale Chords</h4>
              <div className="grid grid-cols-4 gap-2">
                {chordList.map((chord, i) => (
                  <div
                    key={i}
                    className="bg-background/40 border border-border/40 rounded-xl p-3 text-center"
                  >
                    <div className="text-xs text-muted-foreground/60 font-mono mb-1">
                      {scale === "major"
                        ? ["I", "ii", "iii", "IV", "V", "vi", "vii°"][i]
                        : ["i", "ii°", "III", "iv", "v", "VI", "VII"][i]}
                    </div>
                    <div className="font-mono text-sm font-semibold text-foreground">{chord}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
