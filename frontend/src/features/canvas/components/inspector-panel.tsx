import { useState } from "react";
import { useCanvasStore } from "../canvas-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GitBranch, Lightbulb, User, Check, PieChart, Info, Play } from "lucide-react";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { formatRelative } from "@/shared/utils/format";
import { SONG_STATUSES, SONG_STATUS_LABEL } from "@/shared/constants/app";
import type { SongStatus } from "@/shared/types/domain";

interface InspectorPanelProps {
  songId: string;
  collaborators: string[];
  userMap: Map<string, any>;
  tasksList: any[];
  splitSheetData: any;
  onUpdateStatus: (status: SongStatus) => void;
  onToggleTask: (id: string, done: boolean) => void;
}

export function InspectorPanel({
  songId,
  collaborators,
  userMap,
  tasksList,
  splitSheetData,
  onUpdateStatus,
  onToggleTask,
}: InspectorPanelProps) {
  const {
    musicalDocument,
    variations,
    activeVariationId,
    createVariation,
    selectVariation,
    applyVariation,
    deleteVariation,
  } = useCanvasStore();

  const { seek } = usePlaybackStore();

  const [varName, setVarName] = useState("");
  const [varDesc, setVarDesc] = useState("");

  const handleCreateVar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!varName.trim()) return;
    createVariation(varName.trim(), varDesc.trim());
    setVarName("");
    setVarDesc("");
  };

  // Mock analysis insights based on musical keys & chord functions
  const insights = [
    {
      id: "i1",
      type: "harmony",
      severity: "info",
      title: "Strong Cadential Motion",
      description: "You've got a classic I - IV - V progression. The V chord in measure 3 creates solid harmonic tension resolution heading into measure 4.",
    },
    {
      id: "i2",
      type: "prosody",
      severity: "warning",
      title: "Syllable Stress Alert",
      description: "Line 2 in Verse 1 has a high syllable count (14) compared to Line 1 (8). Consider phrasing it with faster eighth notes or trimming to fit.",
    },
    {
      id: "i3",
      type: "rhyme",
      severity: "suggestion",
      title: "Rhyme Scheme suggestion",
      description: "The ending words 'lights' and 'names' form a weak slant rhyme. Try 'nights' or 'flames' for stronger resolution.",
    },
  ];

  return (
    <div className="surface-panel h-full flex flex-col min-h-[500px]">
      <Tabs defaultValue="details" className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-5 h-10 border-b border-border bg-transparent rounded-none p-0">
          <TabsTrigger value="details" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Info</TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Insights</TabsTrigger>
          <TabsTrigger value="variations" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Branch</TabsTrigger>
          <TabsTrigger value="tasks" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Tasks</TabsTrigger>
          <TabsTrigger value="splits" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Splits</TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto p-4">
          {/* DETAILS TAB */}
          <TabsContent value="details" className="space-y-4 m-0">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Collaborators</h3>
              <ul className="space-y-2">
                {collaborators.map((id) => {
                  const person = userMap.get(id);
                  return (
                    <li key={id} className="flex items-center gap-2.5 text-sm">
                      <div className="size-6 rounded-full bg-accent flex items-center justify-center text-xs font-medium">
                        {person?.name?.charAt(0) || "C"}
                      </div>
                      <span>{person?.name || "Writer"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-border pt-3 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Song Status</h3>
              <Select
                value={musicalDocument.analysis.status === "processing" ? "review" : "drafting"}
                onValueChange={(val) => onUpdateStatus(val as SongStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SONG_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {SONG_STATUS_LABEL[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          {/* INSIGHTS / ANALYSIS TAB */}
          <TabsContent value="analysis" className="space-y-4 m-0">
            <div className="flex items-center gap-2 text-primary">
              <Lightbulb className="size-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Musical Analysis</span>
            </div>

            <div className="space-y-3">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3 rounded-lg border text-xs space-y-1.5 transition-all ${
                    insight.severity === "warning" ? "border-warning/30 bg-warning/5"
                      : insight.severity === "suggestion" ? "border-primary/30 bg-primary/5"
                      : "border-border bg-accent/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{insight.title}</span>
                    <span className={`px-1.5 py-0.5 rounded-[3px] text-[9px] uppercase tracking-wide border ${
                      insight.severity === "warning" ? "text-warning border-warning/40"
                        : insight.severity === "suggestion" ? "text-primary border-primary/40"
                        : "text-muted-foreground border-border"
                    }`}>
                      {insight.severity}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-normal">{insight.description}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* VARIATIONS / BRANCHES TAB */}
          <TabsContent value="variations" className="space-y-4 m-0">
            <form onSubmit={handleCreateVar} className="space-y-2.5 p-3 bg-accent/20 rounded-lg border border-border">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <GitBranch className="size-3.5" />
                Branch/Create Lyric Version
              </span>
              <Input
                placeholder="Branch name (e.g. alt-chorus)"
                value={varName}
                onChange={(e) => setVarName(e.target.value)}
                className="h-8 text-xs"
              />
              <Input
                placeholder="Brief description"
                value={varDesc}
                onChange={(e) => setVarDesc(e.target.value)}
                className="h-8 text-xs"
              />
              <Button type="submit" size="sm" className="w-full h-8 text-xs">
                Create Branch
              </Button>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">Active Branches</span>
              
              {/* Original document reference option */}
              <div
                className={`p-2.5 rounded-lg border text-xs flex justify-between items-center transition-all ${
                  activeVariationId === null ? "border-primary bg-primary/5" : "border-border hover:bg-accent/20"
                }`}
              >
                <div>
                  <p className="font-semibold">Main Composition</p>
                  <p className="text-[10px] text-muted-foreground">The primary version of the song</p>
                </div>
                {activeVariationId !== null && (
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" onClick={() => selectVariation(null)}>
                    Select
                  </Button>
                )}
              </div>

              {/* Custom variations */}
              {variations.map((v) => (
                <div
                  key={v.id}
                  className={`p-2.5 rounded-lg border text-xs space-y-1.5 transition-all ${
                    activeVariationId === v.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent/20"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-foreground">{v.name}</span>
                    <div className="flex gap-1.5">
                      {activeVariationId !== v.id ? (
                        <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={() => selectVariation(v.id)}>
                          Compare
                        </Button>
                      ) : (
                        <Button size="sm" variant="default" className="h-6 px-2 text-[10px]" onClick={() => applyVariation(v.id)}>
                          Merge
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-6 px-1.5 text-destructive hover:bg-destructive/10" onClick={() => deleteVariation(v.id)}>
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-normal">{v.description}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TASKS TAB */}
          <TabsContent value="tasks" className="space-y-3 m-0">
            {tasksList.length === 0 && (
              <p className="text-xs text-muted-foreground italic text-center py-8">No tasks assigned to this song.</p>
            )}
            <ul className="space-y-2">
              {tasksList.map((task) => (
                <li key={task.id} className="flex items-center gap-2.5 p-2 bg-accent/20 rounded border border-border text-xs">
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={(checked) => onToggleTask(task.id, checked === true)}
                  />
                  <span className={task.done ? "text-muted-foreground line-through" : "text-foreground"}>
                    {task.title}
                  </span>
                </li>
              ))}
            </ul>
          </TabsContent>

          {/* SPLIT SHEET TAB */}
          <TabsContent value="splits" className="space-y-3 m-0">
            {splitSheetData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-border pb-2">
                  <span className="font-semibold flex items-center gap-1">
                    <PieChart className="size-3.5 text-primary" />
                    Ownership splits
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase">
                    {splitSheetData.finalized ? "Finalized" : "Drafting"}
                  </span>
                </div>
                <ul className="space-y-3 text-xs">
                  {splitSheetData.entries.map((entry: any) => {
                    const person = userMap.get(entry.userId);
                    return (
                      <li key={entry.userId} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{person?.name || "Writer"}</span>
                          <span className="font-mono">{entry.percentage}%</span>
                        </div>
                        <Progress value={entry.percentage} className="h-1.5" />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic text-center py-8">No split sheets defined.</p>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
