import { useEffect } from "react";
import { Disc3, Music4, Settings, User, LayoutGrid } from "lucide-react";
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

/** Global ⌘K palette. Registered once by the app shell. */
export function CommandPalette() {
  const open = useUiStore((state) => state.commandPaletteOpen);
  const setOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const navigate = useStringNavigate();
  const { data } = useWorkspaces();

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

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command palette"
      description="Jump to a workspace or page"
    >
      <CommandInput placeholder="Search workspaces and pages…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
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
          <CommandItem value="Songs" onSelect={() => go("/app/workspaces")}>
            <Music4 className="size-4" aria-hidden="true" />
            Browse songs
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
