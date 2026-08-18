import { createFileRoute } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Bell,
  Database,
  Keyboard,
  Edit3,
  Shield,
  Cpu,
  AlignLeft,
  Sparkles,
  Lock,
  Download,
  Trash2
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
        description="Configure your account preferences, MIDI setups, editor theme overlays, and collaborations."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        <Tabs defaultValue="account" className="flex-1 flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-64 shrink-0">
            <TabsList className="flex flex-col h-auto bg-transparent space-y-1 p-0">
              <TabsTrigger value="account" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <User className="size-4" /> Account
              </TabsTrigger>
              <TabsTrigger value="profile" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Edit3 className="size-4" /> Profile
              </TabsTrigger>
              <TabsTrigger
                value="appearance"
                className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl"
              >
                <Palette className="size-4" /> Appearance
              </TabsTrigger>

              <div className="pt-4 pb-2 px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">
                Workspace
              </div>
              <TabsTrigger value="editor" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Sliders className="size-4" /> Editor
              </TabsTrigger>
              <TabsTrigger value="music" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Music className="size-4" /> Music & Theory
              </TabsTrigger>
              <TabsTrigger
                value="notation"
                className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl"
              >
                <AlignLeft className="size-4" /> Notation
              </TabsTrigger>
              <TabsTrigger value="ai" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Cpu className="size-4" /> AI Assistance
              </TabsTrigger>
              <TabsTrigger
                value="keyboard"
                className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl"
              >
                <Keyboard className="size-4" /> Shortcuts
              </TabsTrigger>

              <div className="pt-4 pb-2 px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">
                System
              </div>
              <TabsTrigger
                value="notifications"
                className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl"
              >
                <Bell className="size-4" /> Notifications
              </TabsTrigger>
              <TabsTrigger value="privacy" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Shield className="size-4" /> Privacy
              </TabsTrigger>
              <TabsTrigger value="data" className="w-full justify-start gap-2 px-3 py-2 text-sm rounded-xl">
                <Database className="size-4" /> Data & Export
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1">
            {/* 1. Account settings */}
            <TabsContent value="account" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Account Settings</h3>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label>Email Address</Label>
                    <div className="text-sm text-muted-foreground bg-background/50 p-3 rounded-xl border border-border/50 font-mono">
                      {user?.email || "user@example.com"}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Handle</Label>
                    <div className="text-sm text-muted-foreground bg-background/50 p-3 rounded-xl border border-border/50 font-mono">
                      @{user?.handle || "username"}
                    </div>
                  </div>
                </div>
                <div className="pt-6 border-t border-border/40 mt-6">
                  <h4 className="font-semibold text-destructive mb-2">Danger Zone</h4>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    Signing out clears cached workspace details and local audio state on this device.
                  </p>
                  <Button
                    variant="destructive"
                    className="rounded-xl px-5"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                  >
                    <LogOut className="size-4 mr-2" aria-hidden="true" />
                    Sign out
                  </Button>
                </div>
              </section>
            </TabsContent>

            {/* 2. Profile settings */}
            <TabsContent value="profile" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Public Profile</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="first-name">First Name</Label>
                      <Input id="first-name" placeholder="Alex" defaultValue={user?.firstName || ""} className="rounded-xl bg-background/50" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="last-name">Last Name</Label>
                      <Input id="last-name" placeholder="Vance" defaultValue={user?.lastName || ""} className="rounded-xl bg-background/50" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="pronouns">Pronouns</Label>
                    <Input id="pronouns" placeholder="he/him" className="rounded-xl bg-background/50" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea id="bio" placeholder="Songwriter, Producer, Multi-instrumentalist..." className="rounded-xl bg-background/50 min-h-[100px] resize-none" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="socials">SoundCloud or Instagram Link</Label>
                    <Input id="socials" type="url" placeholder="https://soundcloud.com/alexvance" className="rounded-xl bg-background/50" />
                  </div>
                </div>
                <div className="flex justify-end pt-4 border-t border-border/30">
                  <Button className="rounded-xl px-5">Save Profile</Button>
                </div>
              </section>
            </TabsContent>

            {/* 3. Appearance settings */}
            <TabsContent value="appearance" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Appearance</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="theme-select">Theme</Label>
                    <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
                      <SelectTrigger id="theme-select" className="w-64 rounded-xl bg-background/50 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="system">Match system</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Verse defaults to dark theme to prevent strain during late-night studio sessions.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-4 border-t border-border/40">
                    <div>
                      <Label htmlFor="collapse-sidebar">Compact sidebar</Label>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Collapse sidebar into icons-only mode to maximize songwriting screen width.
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

            {/* 4. Editor settings */}
            <TabsContent value="editor" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Editor Preferences</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-4 py-2">
                    <div>
                      <Label htmlFor="show-line-numbers">Show Line Numbers</Label>
                      <p className="text-xs text-muted-foreground">Display gutter numbers beside lyrics lines.</p>
                    </div>
                    <Switch id="show-line-numbers" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/30">
                    <div>
                      <Label htmlFor="auto-save">Real-time Auto-save</Label>
                      <p className="text-xs text-muted-foreground">Keep canvas changes synchronized instantly on every keypress.</p>
                    </div>
                    <Switch id="auto-save" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/30">
                    <div>
                      <Label htmlFor="chord-hints">Chord Autocomplete</Label>
                      <p className="text-xs text-muted-foreground">Suggest valid scale chords when editing overlays.</p>
                    </div>
                    <Switch id="chord-hints" defaultChecked />
                  </div>
                  <div className="grid gap-2 border-t border-border/30 pt-4">
                    <Label htmlFor="editor-font">Lyric Font Style</Label>
                    <Select defaultValue="sans">
                      <SelectTrigger id="editor-font" className="w-64 rounded-xl bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sans">IBM Plex Sans (Modern)</SelectItem>
                        <SelectItem value="serif">Instrument Serif (Classic)</SelectItem>
                        <SelectItem value="mono">IBM Plex Mono (Technical)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* 5. Music settings */}
            <TabsContent value="music" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Music & Theory</h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label>Preferred Chord Notation</Label>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      Select notation format shown above lyric rows.
                    </p>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-2.5 text-sm">
                        <input
                          type="radio"
                          name="chord-notation"
                          defaultChecked
                          className="accent-primary w-4 h-4"
                        />
                        Standard (C, Dm, G7)
                      </label>
                      <label className="flex items-center gap-2.5 text-sm">
                        <input
                          type="radio"
                          name="chord-notation"
                          className="accent-primary w-4 h-4"
                        />
                        Roman Numeral (I, ii, V7)
                      </label>
                      <label className="flex items-center gap-2.5 text-sm">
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

            {/* 6. Notation settings */}
            <TabsContent value="notation" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Notation Styles</h3>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="default-notation-export">Default Sheet Export</Label>
                    <Select defaultValue="pdf">
                      <SelectTrigger id="default-notation-export" className="w-64 rounded-xl bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">Standard PDF Sheet</SelectItem>
                        <SelectItem value="midi">Standard MIDI File (.mid)</SelectItem>
                        <SelectItem value="musicxml">MusicXML Format (.xml)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/30">
                    <div>
                      <Label htmlFor="show-accidentals">Auto-sharps/flats detection</Label>
                      <p className="text-xs text-muted-foreground">Adjust accidentals dynamically based on song key signature.</p>
                    </div>
                    <Switch id="show-accidentals" defaultChecked />
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* 7. AI settings */}
            <TabsContent value="ai" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">AI Assistance</h3>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label>Suggestion Aggressiveness</Label>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      Define how actively the built-in advisor suggests chord changes or analyzes syllables.
                    </p>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-2.5 text-sm">
                        <input
                          type="radio"
                          name="ai-aggressiveness"
                          className="accent-primary w-4 h-4"
                        />
                        Passive (Only on demand)
                      </label>
                      <label className="flex items-center gap-2.5 text-sm">
                        <input
                          type="radio"
                          name="ai-aggressiveness"
                          defaultChecked
                          className="accent-primary w-4 h-4"
                        />
                        Balanced (Subtle hints)
                      </label>
                      <label className="flex items-center gap-2.5 text-sm">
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

            {/* 8. Keyboard settings */}
            <TabsContent value="keyboard" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Keyboard Shortcuts</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Verse is keyboard-optimized to keep your hands on the keys while creating.</p>
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Play / Pause Clock</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">Space</kbd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Undo Change</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">⌘ Z / Ctrl Z</kbd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Redo Change</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">⌘ Y / Ctrl Y</kbd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Lyric Mode</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">L</kbd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Chord Overlay Mode</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">C</kbd>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/30">
                    <span className="text-foreground">Melody Mode</span>
                    <kbd className="bg-background border border-border/60 px-2 py-0.5 rounded shadow-sm">M</kbd>
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* 9. Notification settings */}
            <TabsContent value="notifications" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Notification Preferences</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 py-2">
                    <div>
                      <Label htmlFor="notif-comments">New Comments & Feedback</Label>
                      <p className="text-xs text-muted-foreground">Receive an email when co-writers leave annotations.</p>
                    </div>
                    <Switch id="notif-comments" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/30">
                    <div>
                      <Label htmlFor="notif-versions">Version Snapshots</Label>
                      <p className="text-xs text-muted-foreground">Notify when a new lyrics snapshot is committed.</p>
                    </div>
                    <Switch id="notif-versions" />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2 border-t border-border/30">
                    <div>
                      <Label htmlFor="notif-splits">Split Sheets agreements</Label>
                      <p className="text-xs text-muted-foreground">Receive alerts when writer shares are agreed or locked.</p>
                    </div>
                    <Switch id="notif-splits" defaultChecked />
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* 10. Privacy settings */}
            <TabsContent value="privacy" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Privacy & Security</h3>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="privacy-default">Default Project Access</Label>
                    <Select defaultValue="private">
                      <SelectTrigger id="privacy-default" className="w-64 rounded-xl bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private (Only Workspace Members)</SelectItem>
                        <SelectItem value="unlisted">Unlisted (Anyone with secret link)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-4 border-t border-border/30">
                    <div>
                      <Label htmlFor="security-auth">2-Factor Authentication</Label>
                      <p className="text-xs text-muted-foreground">Add a verification step to secure your song copyrights.</p>
                    </div>
                    <Switch id="security-auth" />
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* 11. Data settings */}
            <TabsContent value="data" className="m-0 focus-visible:outline-none">
              <section className="glass-panel max-w-2xl space-y-6 p-6 rounded-2xl bg-surface/30">
                <h3 className="text-lg font-semibold text-foreground">Data & Export</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Verse guarantees that all lyric and audio ownership remains 100% yours. Back up or delete your files at any time.</p>
                <div className="space-y-4 pt-4 border-t border-border/30 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Label className="text-sm font-semibold">Download Backup</Label>
                      <p className="text-xs text-muted-foreground">Export all your compositions and metadata as a standard JSON archive.</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl border-border/50 bg-background/50 gap-1.5">
                      <Download className="size-3.5" /> Export Data
                    </Button>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-4 border-t border-border/30 text-destructive">
                    <div>
                      <Label className="text-sm font-semibold text-destructive">Delete Account</Label>
                      <p className="text-xs text-muted-foreground">Permanently delete your profile and purge all song data from active servers.</p>
                    </div>
                    <Button variant="destructive" size="sm" className="rounded-xl gap-1.5">
                      <Trash2 className="size-3.5" /> Delete Profile
                    </Button>
                  </div>
                </div>
              </section>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
