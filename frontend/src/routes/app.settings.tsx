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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Palette,
  Sliders,
  Music,
  KeyRound,
  Bell,
  Database,
  Keyboard,
  Edit3,
  Shield,
  Cpu,
  AlignLeft,
} from "lucide-react";
import { PageHeader } from "@/shared/components/page-header";
import { useUiStore, type ThemeMode } from "@/shared/store/ui-store";
import { useLogout, useCurrentUser } from "@/features/auth/hooks/use-auth";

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
  const { data: user } = useCurrentUser();

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Tune how Verse looks and behaves on this device."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        <Tabs defaultValue="account" className="flex-1 flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-64 shrink-0">
            <TabsList className="flex flex-col h-auto bg-transparent space-y-1 p-0">
              <TabsTrigger value="account" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <User className="size-4" /> Account
              </TabsTrigger>
              <TabsTrigger value="profile" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Edit3 className="size-4" /> Profile
              </TabsTrigger>
              <TabsTrigger
                value="appearance"
                className="w-full justify-start gap-2 px-3 py-2 text-sm"
              >
                <Palette className="size-4" /> Appearance
              </TabsTrigger>

              <div className="pt-4 pb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Workspace
              </div>
              <TabsTrigger value="editor" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Sliders className="size-4" /> Editor
              </TabsTrigger>
              <TabsTrigger value="music" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Music className="size-4" /> Music & Theory
              </TabsTrigger>
              <TabsTrigger
                value="notation"
                className="w-full justify-start gap-2 px-3 py-2 text-sm"
              >
                <AlignLeft className="size-4" /> Notation
              </TabsTrigger>
              <TabsTrigger value="ai" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Cpu className="size-4" /> AI Assistance
              </TabsTrigger>
              <TabsTrigger
                value="keyboard"
                className="w-full justify-start gap-2 px-3 py-2 text-sm"
              >
                <Keyboard className="size-4" /> Shortcuts
              </TabsTrigger>

              <div className="pt-4 pb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                System
              </div>
              <TabsTrigger
                value="notifications"
                className="w-full justify-start gap-2 px-3 py-2 text-sm"
              >
                <Bell className="size-4" /> Notifications
              </TabsTrigger>
              <TabsTrigger value="privacy" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Shield className="size-4" /> Privacy
              </TabsTrigger>
              <TabsTrigger value="data" className="w-full justify-start gap-2 px-3 py-2 text-sm">
                <Database className="size-4" /> Data & Export
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1">
            <TabsContent value="account" className="m-0 focus-visible:outline-none">
              <section className="surface-panel max-w-2xl space-y-6 p-6">
                <h3 className="text-lg font-medium">Account Settings</h3>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label>Email Address</Label>
                    <div className="text-sm text-muted-foreground bg-surface p-3 rounded border border-border">
                      {user?.email || "user@example.com"}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Handle</Label>
                    <div className="text-sm text-muted-foreground bg-surface p-3 rounded border border-border">
                      @{user?.handle || "username"}
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-border mt-6">
                  <h4 className="font-medium text-destructive mb-2">Danger Zone</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Signing out clears cached workspace data on this device.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                  >
                    <LogOut className="size-4 mr-2" aria-hidden="true" />
                    Sign out
                  </Button>
                </div>
              </section>
            </TabsContent>

            <TabsContent value="appearance" className="m-0 focus-visible:outline-none">
              <section className="surface-panel max-w-2xl space-y-6 p-6">
                <h3 className="text-lg font-medium">Appearance</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="theme-select">Theme</Label>
                    <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
                      <SelectTrigger id="theme-select" className="w-64">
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

                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/50">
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
                </div>
              </section>
            </TabsContent>

            <TabsContent value="music" className="m-0 focus-visible:outline-none">
              <section className="surface-panel max-w-2xl space-y-6 p-6">
                <h3 className="text-lg font-medium">Music & Theory</h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label>Preferred Chord Notation</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      How should chords be displayed by default?
                    </p>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="chord-notation"
                          defaultChecked
                          className="accent-primary w-4 h-4"
                        />
                        Standard (C, Dm, G7)
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="chord-notation"
                          className="accent-primary w-4 h-4"
                        />
                        Roman Numeral (I, ii, V7)
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="chord-notation"
                          className="accent-primary w-4 h-4"
                        />
                        Nashville Number System (1, 2m, 57)
                      </label>
                    </div>
                  </div>
                </div>
              </section>
            </TabsContent>

            <TabsContent value="ai" className="m-0 focus-visible:outline-none">
              <section className="surface-panel max-w-2xl space-y-6 p-6">
                <h3 className="text-lg font-medium">AI Assistance</h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label>Suggestion Aggressiveness</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      How actively should the AI suggest changes to your music?
                    </p>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="ai-aggressiveness"
                          className="accent-primary w-4 h-4"
                        />
                        Passive (Only on demand)
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="ai-aggressiveness"
                          defaultChecked
                          className="accent-primary w-4 h-4"
                        />
                        Balanced (Subtle hints)
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="ai-aggressiveness"
                          className="accent-primary w-4 h-4"
                        />
                        Active (Always suggesting)
                      </label>
                    </div>
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* Empty states for the rest */}
            <TabsContent value="profile" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Profile settings coming soon.
              </div>
            </TabsContent>
            <TabsContent value="editor" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Editor preferences coming soon.
              </div>
            </TabsContent>
            <TabsContent value="notation" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Notation settings coming soon.
              </div>
            </TabsContent>
            <TabsContent value="keyboard" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Keyboard shortcuts configuration coming soon.
              </div>
            </TabsContent>
            <TabsContent value="notifications" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Notifications settings coming soon.
              </div>
            </TabsContent>
            <TabsContent value="privacy" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Privacy settings coming soon.
              </div>
            </TabsContent>
            <TabsContent value="data" className="m-0 focus-visible:outline-none">
              <div className="surface-panel max-w-2xl p-6 text-muted-foreground text-sm">
                Data & Export settings coming soon.
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
