import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  Settings,
  Music,
  FileText,
  Eye,
  Sliders,
  Cpu,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/shared/components/skeletons";
import { ErrorState } from "@/shared/components/error-state";
import { formatRelative } from "@/shared/utils/format";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { SectionNavigator } from "@/features/canvas/components/section-navigator";
import { LyricsEditor } from "@/features/canvas/components/lyrics-editor";
import { InspectorPanel } from "@/features/canvas/components/inspector-panel";
import { PlaybackBar } from "@/features/canvas/components/playback-bar";
import { BeatGrid } from "@/components/music/beat-grid";
import { LeadSheet } from "@/features/canvas/components/lead-sheet";
import { ChordChart } from "@/features/canvas/components/chord-chart";
import { SongMap } from "@/features/analysis/components/song-map";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts";
import { AutosaveIndicator, AnalysisStatusBadge } from "@/components/music/primitives";
import type { SongStatus } from "@/shared/types/domain";
import { useUiStore } from "@/shared/store/ui-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  songAudioQuery,
  songDetailQuery,
  songSplitSheetQuery,
  songTasksQuery,
  songVersionsQuery,
  useToggleTask,
  useUpdateSong,
  useUpdateDocument,
  useCreateAudioIdea,
} from "@/features/songs/hooks/use-songs";
import { useUserMap } from "@/features/profile/hooks/use-users";

export const Route = createFileRoute("/app/workspaces/$workspaceId/songs/$songId")({
  head: () => ({
    meta: [
      { title: "Song Canvas — Verse" },
      { name: "description", content: "Interactive musical composition workspace." },
    ],
  }),
  component: SongDetailPage,
});

function SongDetailPage() {
  const { workspaceId, songId } = useParams({ strict: false }) as {
    workspaceId: string;
    songId: string;
  };

  const song = useQuery(songDetailQuery(workspaceId, songId));
  const versions = useQuery(songVersionsQuery(workspaceId, songId));
  const audio = useQuery(songAudioQuery(workspaceId, songId));
  const splitSheet = useQuery(songSplitSheetQuery(workspaceId, songId));
  const tasks = useQuery(songTasksQuery(workspaceId, songId));
  const userMap = useUserMap();

  const updateSong = useUpdateSong(workspaceId, songId);
  const updateDocument = useUpdateDocument(workspaceId, songId);
  const toggleTask = useToggleTask(workspaceId, songId);
  const createAudioIdea = useCreateAudioIdea(workspaceId, songId);

  // Canvas State Store
  const {
    musicalDocument,
    activeMode,
    focusMode,
    performanceMode,
    theoryMode,
    autosaveState,
    loadSong,
    loadMusicalDocument,
    setActiveMode,
    setFocusMode,
    setPerformanceMode,
    setTheoryMode,
    setAutosaveState,
    undo,
    redo,
    transposeSong,
  } = useCanvasStore();

  const { isPlaying, play, pause, seek, currentTick, ppqn } = usePlaybackStore();

  const { setActiveWorkspaceId, setActiveSongId } = useUiStore();

  // Track when canvas store is fully populated
  const [canvasReady, setCanvasReady] = useState(false);

  // Load song details into composition store on mount
  useEffect(() => {
    if (song.data) {
      if (song.data.musicalDocument) {
        loadMusicalDocument(song.data.musicalDocument);
      } else {
        loadSong(
          song.data.id,
          song.data.bpm || 120,
          song.data.musicalKey || "C major",
          song.data.lyrics || "",
          [],
          [],
        );
      }
      setActiveWorkspaceId(workspaceId);
      setActiveSongId(songId);
      setCanvasReady(true);
    }

    return () => {
      setActiveWorkspaceId(null);
      setActiveSongId(null);
      setCanvasReady(false);
    };
  }, [
    song.data?.id,
    song.data?.lyrics,
    song.data?.bpm,
    song.data?.musicalKey,
    song.data?.musicalDocument,
    workspaceId,
    songId,
    loadSong,
    loadMusicalDocument,
    setActiveWorkspaceId,
    setActiveSongId,
  ]);

  // Simulation of backend autosave after changes (dirty state trigger)
  useEffect(() => {
    if (autosaveState === "dirty") {
      setAutosaveState("saving");
      const timer = setTimeout(() => {
        // Sync to actual backend API via the new document endpoint
        updateDocument.mutate(musicalDocument, {
          onSuccess: () => {
            setAutosaveState("saved");
          },
          onError: () => {
            setAutosaveState("failed");
          },
        });
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [autosaveState, musicalDocument, setAutosaveState, updateDocument]);

  // Centralized keyboard command registry shortcuts
  useKeyboardShortcuts(
    [
      {
        key: "Space",
        preventDefault: true,
        handler: () => {
          if (isPlaying) pause();
          else play();
        },
      },
      {
        key: "ArrowLeft",
        handler: () => {
          seek(Math.max(0, currentTick - ppqn)); // Go back 1 beat
        },
      },
      {
        key: "ArrowRight",
        handler: () => {
          seek(currentTick + ppqn); // Forward 1 beat
        },
      },
      {
        key: "z",
        ctrlKey: true,
        preventDefault: true,
        handler: () => undo(),
      },
      {
        key: "z",
        metaKey: true,
        preventDefault: true,
        handler: () => undo(),
      },
      {
        key: "y",
        ctrlKey: true,
        preventDefault: true,
        handler: () => redo(),
      },
      {
        key: "y",
        metaKey: true,
        preventDefault: true,
        handler: () => redo(),
      },
      {
        key: "l",
        handler: () => setActiveMode("lyrics"),
      },
      {
        key: "c",
        handler: () => setActiveMode("chords"),
      },
      {
        key: "m",
        handler: () => setActiveMode("melody"),
      },
      {
        key: "t",
        handler: () => setTheoryMode(!theoryMode),
      },
      {
        key: "f",
        handler: () => setFocusMode(!focusMode),
      },
      {
        key: "p",
        handler: () => setPerformanceMode(!performanceMode),
      },
    ],
    [
      isPlaying,
      currentTick,
      ppqn,
      theoryMode,
      focusMode,
      performanceMode,
      undo,
      redo,
      play,
      pause,
      seek,
      setActiveMode,
      setTheoryMode,
      setFocusMode,
      setPerformanceMode,
    ],
  );

  if (song.isPending || !canvasReady) return <PageSkeleton />;
  if (song.isError || !song.data) return <ErrorState onRetry={() => void song.refetch()} />;

  const current = song.data;

  return (
    <div className={`song-canvas flex flex-col gap-0 h-full w-full overflow-hidden ${focusMode ? "px-0" : ""}`}>
      {/* 1. Navigator Header */}
      {!focusMode && (
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface shrink-0">
          <div className="flex items-center gap-3">
            <Link
              to="/app/workspaces/$workspaceId"
              params={{ workspaceId }}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="size-5" />
            </Link>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-semibold tracking-tight text-gradient-brand">
                  {musicalDocument.keySignature?.root ? current.title : "Loading song..."}
                </span>
                <span className="text-[10px] bg-accent/80 text-muted-foreground px-2 py-0.5 rounded border border-border">
                  m. {musicalDocument.sections?.length || 0} sections
                </span>
              </div>
              <div className="flex items-center text-xs text-muted-foreground leading-none mt-0.5 gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 hover:text-foreground transition-colors font-mono">
                      {musicalDocument.keySignature?.root || "C"} {musicalDocument.keySignature?.scale || "major"}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48 text-xs font-mono">
                    <DropdownMenuItem
                      onClick={() => transposeSong(1)}
                      className="gap-2 cursor-pointer"
                    >
                      <ArrowUpRight className="size-3.5 text-primary" /> +1 Semitone
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => transposeSong(-1)}
                      className="gap-2 cursor-pointer"
                    >
                      <ArrowDownRight className="size-3.5 text-melody" /> -1 Semitone
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => transposeSong(2)}
                      className="gap-2 cursor-pointer"
                    >
                      <ArrowUpRight className="size-3.5 text-primary" /> +2 Semitones (Whole Step)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => transposeSong(-2)}
                      className="gap-2 cursor-pointer"
                    >
                      <ArrowDownRight className="size-3.5 text-melody" /> -2 Semitones (Whole Step)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <span>·</span>
                <span>{usePlaybackStore.getState().tempo} BPM</span>
                <span>·</span>
                <span>updated {formatRelative(current.updatedAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <AnalysisStatusBadge status="completed" />
              <AutosaveIndicator state={autosaveState} />
            </div>

            <div className="h-4 w-px bg-border" />

            <div className="flex gap-1.5">
              <Button
                variant={activeMode === "lyrics" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("lyrics")}
              >
                <FileText className="size-3.5" />
                Lyrics
              </Button>
              <Button
                variant={activeMode === "chords" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("chords")}
              >
                <Sliders className="size-3.5" />
                Chords
              </Button>
              <Button
                variant={activeMode === "melody" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("melody")}
              >
                <Music className="size-3.5" />
                Melody
              </Button>
              <Button
                variant={activeMode === "lead-sheet" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("lead-sheet")}
              >
                <FileText className="size-3.5" />
                Lead Sheet
              </Button>
              <Button
                variant={activeMode === "chord-chart" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("chord-chart")}
              >
                <LayoutGrid className="size-3.5" />
                Chord Chart
              </Button>
              <Button
                variant={activeMode === "song-map" ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1"
                onClick={() => setActiveMode("song-map")}
              >
                <Map className="size-3.5" />
                Song Map
              </Button>
              <Button
                variant={theoryMode ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs gap-1 ml-2 border-primary/20"
                onClick={() => setTheoryMode(!theoryMode)}
              >
                <Cpu className="size-3.5 text-primary" />
                Theory
              </Button>
            </div>
          </div>
        </header>
      )}

      {/* 2. Section Navigator */}
      <SectionNavigator />

      {/* 3 & 4. Left Workspace + Right Inspector Grid */}
      <div className="flex-1 grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_340px] overflow-hidden bg-background/50 grid-noise">
        {/* Left Workspace */}
        <section className="flex flex-col gap-4 overflow-hidden h-full min-h-0">
          {activeMode === "song-map" ? (
            <SongMap />
          ) : activeMode === "lead-sheet" ? (
            <LeadSheet />
          ) : activeMode === "chord-chart" ? (
            <ChordChart />
          ) : activeMode !== "melody" ? (
            <LyricsEditor />
          ) : (
            <div className="flex flex-col h-full gap-4 min-h-0">
              <div className="flex-1 min-h-0">
                <LyricsEditor />
              </div>
              <div className="flex-1 min-h-0">
                <BeatGrid />
              </div>
            </div>
          )}
        </section>

        {/* Right Inspector */}
        {!focusMode && (
          <aside className="overflow-y-auto">
            <InspectorPanel
              songId={songId}
              collaborators={current.collaboratorIds}
              userMap={userMap}
              tasksList={tasks.data || []}
              splitSheetData={splitSheet.data}
              audioIdeas={audio.data || []}
              songSections={musicalDocument.sections}
              onCreateAudioIdea={(input) => createAudioIdea.mutate(input)}
              onUpdateStatus={(status) => updateSong.mutate({ status })}
              onToggleTask={(taskId, done) => toggleTask.mutate({ taskId, done })}
            />
          </aside>
        )}
      </div>

      {/* 5. Bottom Playback Bar */}
      <PlaybackBar />
    </div>
  );
}
