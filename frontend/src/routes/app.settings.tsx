import { createFileRoute } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/shared/components/page-header";
import { useUiStore, type ThemeMode } from "@/shared/store/ui-store";
import { useLogout } from "@/features/auth/hooks/use-auth";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Verse" },
      { name: "description", content: "Appearance, workspace preferences and session settings." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUiStore((state) => state.setSidebarCollapsed);
  const logout = useLogout();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Tune how Verse looks and behaves on this device."
      />

      <section className="surface-panel max-w-lg space-y-6 p-5">
        <div className="space-y-2">
          <Label htmlFor="theme-select">Theme</Label>
          <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
            <SelectTrigger id="theme-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="system">Match system</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Verse is designed dark-first for late sessions.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="collapse-sidebar">Compact sidebar</Label>
            <p className="text-sm text-muted-foreground">
              Show icons only to give lyrics more room.
            </p>
          </div>
          <Switch
            id="collapse-sidebar"
            checked={sidebarCollapsed}
            onCheckedChange={setSidebarCollapsed}
          />
        </div>
      </section>

      <section className="surface-panel max-w-lg space-y-3 p-5">
        <h2 className="font-semibold">Session</h2>
        <p className="text-sm text-muted-foreground">
          Signing out clears cached workspace data on this device.
        </p>
        <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </Button>
      </section>
    </div>
  );
}
