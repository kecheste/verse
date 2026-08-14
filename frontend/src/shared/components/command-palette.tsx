import { useEffect } from "react";
import {
  Disc3,
  Music4,
  Settings,
  User,
  LayoutGrid,
  Play,
  Pause,
  Cpu,
  Eye,
  Sliders,
  GitBranch,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useUiStore } from "@/shared/store/ui-store";
import { useStringNavigate } from "@/shared/utils/navigation";
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { usePlaybackStore } from "@/features/playback/playback-store";

/** Global ⌘K palette. Registered once by the app shell. */
export function CommandPalette() {
  const open = useUiStore((state) => state.commandPaletteOpen);
  const setOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const activeSongId = useUiStore((state) => state.activeSongId);
  const navigate = useStringNavigate();
  const { data } = useWorkspaces();

  // Canvas stores for commands
  const canvasStore = useCanvasStore();
  const playbackStore = usePlaybackStore();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const runSongCommand = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search workspaces, pages, and commands…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>

        {activeSongId && (
          <CommandGroup heading="Song Canvas Commands">
            <CommandItem
              value="Play or Pause playback"
              onSelect={() =>
                runSongCommand(() => {
                  if (playbackStore.isPlaying) playbackStore.pause();
                  else playbackStore.play();
                })
              }
            >
              {playbackStore.isPlaying ? (
                <Pause className="size-4 text-primary" aria-hidden="true" />
              ) : (
                <Play className="size-4 text-primary" aria-hidden="true" />
              )}
              {playbackStore.isPlaying ? "Pause Playback" : "Start Playback"}
            </CommandItem>

            <CommandItem
              value="Toggle Theory Mode"
              onSelect={() =>
                runSongCommand(() => canvasStore.setTheoryMode(!canvasStore.theoryMode))
              }
            >
              <Cpu className="size-4 text-primary" aria-hidden="true" />
              Toggle Theory Mode ({canvasStore.theoryMode ? "On" : "Off"})
            </CommandItem>

            <CommandItem
              value="Toggle Focus Mode"
              onSelect={() =>
                runSongCommand(() => canvasStore.setFocusMode(!canvasStore.focusMode))
              }
            >
              <Eye className="size-4 text-primary" aria-hidden="true" />
              Toggle Focus Mode ({canvasStore.focusMode ? "On" : "Off"})
            </CommandItem>

            <CommandItem
              value="Switch to Lyrics editor mode"
              onSelect={() => runSongCommand(() => canvasStore.setActiveMode("lyrics"))}
            >
              <Music4 className="size-4 text-primary" aria-hidden="true" />
              Switch to Lyrics Mode
            </CommandItem>

            <CommandItem
              value="Switch to Chords editor mode"
              onSelect={() => runSongCommand(() => canvasStore.setActiveMode("chords"))}
            >
              <Sliders className="size-4 text-primary" aria-hidden="true" />
              Switch to Chords Mode
            </CommandItem>

            <CommandItem
              value="Switch to Melody editor mode"
              onSelect={() => runSongCommand(() => canvasStore.setActiveMode("melody"))}
            >
              <Music4 className="size-4 text-primary" aria-hidden="true" />
              Switch to Melody Mode
            </CommandItem>

            <CommandItem
              value="Create New Branch or Variation"
              onSelect={() =>
                runSongCommand(() => {
                  const name = prompt("Branch name:", "alt-verse");
                  if (name) canvasStore.createVariation(name, "Created from command palette");
                })
              }
            >
              <GitBranch className="size-4 text-primary" aria-hidden="true" />
              Create New Branch/Variation
            </CommandItem>
          </CommandGroup>
        )}

        <CommandGroup heading="Workspaces">
          {(data?.items ?? []).map((workspace) => (
            <CommandItem
              key={workspace.id}
              value={workspace.name}
              onSelect={() => go(`/app/workspaces/${workspace.id}`)}
            >
              <Disc3 className="size-4" aria-hidden="true" />
              {workspace.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Navigate">
          <CommandItem value="All workspaces" onSelect={() => go("/app/workspaces")}>
            <LayoutGrid className="size-4" aria-hidden="true" />
            All workspaces
          </CommandItem>
          <CommandItem value="Profile" onSelect={() => go("/app/profile")}>
            <User className="size-4" aria-hidden="true" />
            Profile
          </CommandItem>
          <CommandItem value="Settings" onSelect={() => go("/app/settings")}>
            <Settings className="size-4" aria-hidden="true" />
            Settings
          </CommandItem>
          <CommandItem value="Browse all songs" onSelect={() => go("/app/workspaces")}>
            <Music4 className="size-4" aria-hidden="true" />
            Browse songs
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
