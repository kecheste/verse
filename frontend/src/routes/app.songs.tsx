import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  Music,
  Plus,
  Sliders,
  Users,
  Play,
  FileText,
  Clock,
  Sparkles,
  Volume2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/shared/components/page-header";

export const Route = createFileRoute("/app/songs")({
  head: () => ({
    meta: [
      { title: "Songs Library — Verse" },
      { name: "description", content: "A catalog of all your active tracks and song drafts." },
    ],
  }),
  component: SongsLibraryPage,
});

const MOCK_SONGS = [
  {
    id: "6a8013020426a74c81ef730c",
    title: "Tizita",
    workspace: "Tizita — Workspace",
    workspaceId: "6a800fd63d922d8981792557",
    bpm: 68,
    key: "A minor",
    status: "Drafting",
    sections: 4,
    updatedAt: "10m ago",
    vocals: "Lead vocal hum.mp3"
  },
  {
    id: "6a8013020426a74c81ef730d",
    title: "Midnight Jam",
    workspace: "Studio Sessions",
    workspaceId: "6a800fd63d922d8981792558",
    bpm: 120,
    key: "C major",
    status: "Demo",
    sections: 6,
    updatedAt: "1h ago",
    vocals: "Synth lead scratch.wav"
  },
  {
    id: "6a8013020426a74c81ef730e",
    title: "Lunar Echo",
    workspace: "Summer Album 2026",
    workspaceId: "6a800fd63d922d8981792559",
    bpm: 94,
    key: "F# minor",
    status: "Completed",
    sections: 5,
    updatedAt: "2 days ago",
    vocals: "Lofi guide track.wav"
  },
  {
    id: "6a8013020426a74c81ef730f",
    title: "Neon Sunrise",
    workspace: "Summer Album 2026",
    workspaceId: "6a800fd63d922d8981792559",
    bpm: 128,
    key: "E major",
    status: "Idea Draft",
    sections: 3,
    updatedAt: "1 week ago",
    vocals: null
  }
];

function SongsLibraryPage() {
  const [search, setSearch] = useState("");

  const filteredSongs = MOCK_SONGS.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.workspace.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Library"
        title="All Songs"
        description="A unified catalog of every composition, track, and arrangement across your workspaces."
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
            placeholder="Search songs by title or workspace..."
            className="pl-9 rounded-xl border-border/60 bg-background/50"
          />
        </div>
      </div>

      <div className="glass-panel border-border/50 rounded-2xl overflow-hidden bg-surface/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-surface/10">
                <th className="p-4 pl-6">Title</th>
                <th className="p-4">Workspace</th>
                <th className="p-4">Tempo & Key</th>
                <th className="p-4">Attached Vocal Guide</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Updated</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {filteredSongs.map((song) => (
                <tr key={song.id} className="hover:bg-surface/20 transition-colors">
                  <td className="p-4 pl-6 font-semibold text-foreground flex items-center gap-2">
                    <Music className="size-4 text-primary" />
                    <Link
                      to="/app/workspaces/$workspaceId/songs/$songId"
                      params={{ workspaceId: song.workspaceId, songId: song.id }}
                      className="hover:text-primary hover:underline transition-colors"
                    >
                      {song.title}
                    </Link>
                  </td>
                  <td className="p-4 text-muted-foreground">{song.workspace}</td>
                  <td className="p-4 font-mono text-xs text-foreground">
                    {song.bpm} BPM · {song.key}
                  </td>
                  <td className="p-4">
                    {song.vocals ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                        <Volume2 className="size-3" />
                        {song.vocals}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground/60">—</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                      song.status === "Completed"
                        ? "bg-green-500/10 text-green-400 border border-green-500/20"
                        : song.status === "Demo"
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        : "bg-primary/10 text-primary border border-primary/20"
                    }`}>
                      {song.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{song.updatedAt}</td>
                  <td className="p-4 pr-6 text-right">
                    <Button size="sm" variant="ghost" className="rounded-xl h-8 gap-1" asChild>
                      <Link
                        to="/app/workspaces/$workspaceId/songs/$songId"
                        params={{ workspaceId: song.workspaceId, songId: song.id }}
                      >
                        Open Editor
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredSongs.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    No songs found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
