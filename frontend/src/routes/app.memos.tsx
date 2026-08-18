import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mic2,
  Play,
  Pause,
  Clock,
  Music,
  Trash2,
  Download,
  Search,
  Volume2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/shared/components/page-header";

export const Route = createFileRoute("/app/memos")({
  head: () => ({
    meta: [
      { title: "Voice Memos — Verse" },
      { name: "description", content: "Audit and playback songwriting vocal guides, chord scratchpad hums." },
    ],
  }),
  component: MemosPage,
});

const MOCK_MEMOS = [
  {
    id: "m1",
    filename: "Tizita_hum_v2.mp3",
    song: "Tizita",
    workspace: "Tizita — Workspace",
    workspaceId: "6a800fd63d922d8981792557",
    songId: "6a8013020426a74c81ef730c",
    duration: "1:45",
    uploadedBy: "Sara Miller",
    date: "10m ago",
    size: "2.4 MB"
  },
  {
    id: "m2",
    filename: "Synth lead scratch.wav",
    song: "Midnight Jam",
    workspace: "Studio Sessions",
    workspaceId: "6a800fd63d922d8981792558",
    songId: "6a8013020426a74c81ef730d",
    duration: "0:52",
    uploadedBy: "Alex Vance",
    date: "1h ago",
    size: "4.8 MB"
  },
  {
    id: "m3",
    filename: "Guitar riff acoustic.m4a",
    song: "Midnight Jam",
    workspace: "Studio Sessions",
    workspaceId: "6a800fd63d922d8981792558",
    songId: "6a8013020426a74c81ef730d",
    duration: "2:10",
    uploadedBy: "Alex Vance",
    date: "Yesterday",
    size: "3.1 MB"
  },
  {
    id: "m4",
    filename: "Lofi guide track.wav",
    song: "Lunar Echo",
    workspace: "Summer Album 2026",
    workspaceId: "6a800fd63d922d8981792559",
    songId: "6a8013020426a74c81ef730e",
    duration: "3:15",
    uploadedBy: "Sara Miller",
    date: "2 days ago",
    size: "8.2 MB"
  }
];

function MemosPage() {
  const [search, setSearch] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const togglePlay = (id: string) => {
    setPlayingId(playingId === id ? null : id);
  };

  const filteredMemos = MOCK_MEMOS.filter(
    (m) =>
      m.filename.toLowerCase().includes(search.toLowerCase()) ||
      m.song.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Audio Hub"
        title="Voice Memos"
        description="Listen, review, and play back all songwriting vocal hums, chords scratchpads, and acoustic recordings."
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audio files or song tags..."
            className="pl-9 rounded-xl border-border/60 bg-background/50"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredMemos.map((memo) => {
          const isPlaying = playingId === memo.id;
          return (
            <div
              key={memo.id}
              className="glass-panel p-5 rounded-2xl flex flex-col gap-4 bg-surface/30 border-border/50 hover:bg-surface/50 transition-all duration-300 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Button
                    size="icon"
                    onClick={() => togglePlay(memo.id)}
                    className="size-10 rounded-full shrink-0 shadow-md shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/95"
                  >
                    {isPlaying ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current ml-0.5" />}
                  </Button>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm truncate">{memo.filename}</h3>
                    <p className="text-xs text-muted-foreground">
                      Size: {memo.size} · Length: {memo.duration}
                    </p>
                  </div>
                </div>
                <div className="text-[10px] text-muted-foreground/60">{memo.date}</div>
              </div>

              {/* Simulated Waveform Player */}
              <div className="h-10 bg-background/40 rounded-xl border border-border/30 flex items-center justify-between px-4 relative overflow-hidden">
                <div className="flex gap-0.5 items-center flex-1 h-6">
                  {Array.from({ length: 48 }).map((_, i) => {
                    const heightVal = Math.sin(i * 0.4) * 8 + (isPlaying ? Math.random() * 8 : 4) + 12;
                    return (
                      <div
                        key={i}
                        className={`w-[3px] rounded-full transition-all duration-100 ${
                          isPlaying ? "bg-primary/80" : "bg-muted-foreground/30"
                        }`}
                        style={{ height: `${heightVal}px` }}
                      />
                    );
                  })}
                </div>
                <span className="text-[10px] font-mono text-muted-foreground/80 pl-3 shrink-0">
                  {isPlaying ? "0:14" : "0:00"} / {memo.duration}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-border/20 pt-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Music className="size-3 text-primary" />
                    <Link
                      to="/app/workspaces/$workspaceId/songs/$songId"
                      params={{ workspaceId: memo.workspaceId, songId: memo.songId }}
                      className="hover:underline hover:text-foreground"
                    >
                      {memo.song}
                    </Link>
                  </span>
                  <span className="text-muted-foreground/40">·</span>
                  <span className="text-muted-foreground">by {memo.uploadedBy}</span>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="ghost" size="icon" className="size-7 rounded-lg text-muted-foreground hover:text-foreground">
                    <Download className="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-7 rounded-lg text-destructive hover:text-destructive/80">
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
        {filteredMemos.length === 0 && (
          <div className="col-span-2 p-12 text-center text-muted-foreground">
            No audio memos found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
