import { useState } from "react";
import { useCanvasStore } from "../canvas-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Trash2,
  GitBranch,
  Lightbulb,
  PieChart,
  AlertTriangle,
  Info,
  CheckCircle,
} from "lucide-react";
import { TheoryPanel } from "./theory-panel";
import { SONG_STATUSES, SONG_STATUS_LABEL } from "@/shared/constants/app";
import type { SongStatus } from "@/shared/types/domain";
import type { AnalysisInsight } from "@/music/theory/musical-document";
import { cn } from "@/lib/utils";

interface InspectorPanelProps {
  songId: string;
  collaborators: string[];
  userMap: Map<string, any>;
  tasksList: any[];
  splitSheetData: any;
  onUpdateStatus: (status: SongStatus) => void;
  onToggleTask: (id: string, done: boolean) => void;
}

function InsightCard({ insight }: { insight: AnalysisInsight }) {
  const config = {
    warning: { ring: "border-warning/30 bg-warning/5", badge: "text-warning border-warning/40" },
    suggestion: { ring: "border-primary/30 bg-primary/5", badge: "text-primary border-primary/40" },
    info: { ring: "border-border bg-accent/20", badge: "text-muted-foreground border-border" },
  };
  const { ring, badge } = config[insight.severity] ?? config.info;

  return (
    <div className={cn("p-3 rounded-lg border text-xs space-y-1.5", ring)}>
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold text-foreground leading-snug">{insight.title}</span>
        <span
          className={cn(
            "shrink-0 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide border",
            badge,
          )}
        >
          {insight.severity}
        </span>
      </div>
      <p className="text-muted-foreground leading-relaxed">{insight.description}</p>
    </div>
  );
}

export function InspectorPanel({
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
    selectedSyllableId,
    selectedChordId,
    selectedNoteIds,
    createVariation,
    selectVariation,
    applyVariation,
    deleteVariation,
  } = useCanvasStore();

  const [varName, setVarName] = useState("");
  const [varDesc, setVarDesc] = useState("");

  const handleCreateVar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!varName.trim()) return;
    createVariation(varName.trim(), varDesc.trim());
    setVarName("");
    setVarDesc("");
  };

  const hasSelection = !!selectedSyllableId || !!selectedChordId || selectedNoteIds.length > 0;
  const insights = musicalDocument.analysis.insights;

  return (
    <div className="surface-panel h-full flex flex-col min-h-[500px]">
      <Tabs defaultValue={hasSelection ? "selection" : "info"} className="flex-1 flex flex-col">
        <TabsList className="flex h-9 border-b border-border bg-transparent rounded-none p-0 overflow-x-auto shrink-0">
          {hasSelection && (
            <TabsTrigger
              value="selection"
              className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
            >
              Selection
            </TabsTrigger>
          )}
          <TabsTrigger
            value="info"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Info
          </TabsTrigger>
          <TabsTrigger
            value="insights"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Insights
          </TabsTrigger>
          <TabsTrigger
            value="branch"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Branch
          </TabsTrigger>
          <TabsTrigger
            value="tasks"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Tasks
          </TabsTrigger>
          <TabsTrigger
            value="splits"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Splits
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto p-4">
          <TabsContent value="selection" className="m-0">
            <TheoryPanel />
          </TabsContent>

          <TabsContent value="info" className="space-y-4 m-0">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Collaborators
              </h3>
              {collaborators.length === 0 ? (
                <p className="text-xs text-muted-foreground/60 italic">No collaborators.</p>
              ) : (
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
              )}
            </div>

            {musicalDocument.concept && (
              <div className="border-t border-border pt-3 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Song Concept
                </h3>
                {musicalDocument.concept.theme && (
                  <div className="text-xs">
                    <span className="text-muted-foreground">Theme: </span>
                    {musicalDocument.concept.theme}
                  </div>
                )}
                {musicalDocument.concept.mood && (
                  <div className="text-xs">
                    <span className="text-muted-foreground">Mood: </span>
                    {musicalDocument.concept.mood}
                  </div>
                )}
                {musicalDocument.concept.pointOfView && (
                  <div className="text-xs">
                    <span className="text-muted-foreground">POV: </span>
                    {musicalDocument.concept.pointOfView}
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-border pt-3 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Song Status
              </h3>
              <Select
                defaultValue="drafting"
                onValueChange={(val) => onUpdateStatus(val as SongStatus)}
              >
                <SelectTrigger className="w-full text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SONG_STATUSES.map((status) => (
                    <SelectItem key={status} value={status} className="text-xs">
                      {SONG_STATUS_LABEL[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-3 m-0">
            <div className="flex items-center gap-2 text-primary pb-1">
              <Lightbulb className="size-3.5" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Analysis</span>
              <span className="ml-auto text-[10px] text-muted-foreground capitalize">
                {musicalDocument.analysis.status}
              </span>
            </div>

            {insights.length > 0 ? (
              <div className="space-y-2">
                {insights.map((insight) => (
                  <InsightCard key={insight.id} insight={insight} />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-muted-foreground">No insights yet.</p>
                <p className="text-[11px] text-muted-foreground/60">
                  {musicalDocument.analysis.status === "idle"
                    ? "Analysis hasn't run for this song yet."
                    : musicalDocument.analysis.status === "processing"
                      ? "Analysis is running…"
                      : "Add lyrics, notes, and chords to enable insights."}
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="branch" className="space-y-4 m-0">
            <form
              onSubmit={handleCreateVar}
              className="space-y-2 p-3 bg-accent/20 rounded-lg border border-border"
            >
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <GitBranch className="size-3.5" />
                New Branch
              </span>
              <Input
                placeholder="Branch name (e.g. alt-chorus)"
                value={varName}
                onChange={(e) => setVarName(e.target.value)}
                className="h-8 text-xs"
              />
              <Input
                placeholder="What are you exploring?"
                value={varDesc}
                onChange={(e) => setVarDesc(e.target.value)}
                className="h-8 text-xs"
              />
              <Button type="submit" size="sm" className="w-full h-8 text-xs">
                Create Branch
              </Button>
            </form>

            <div className="space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
                Branches
              </span>

              <div
                className={cn(
                  "p-2.5 rounded-lg border text-xs flex justify-between items-center",
                  activeVariationId === null ? "border-primary bg-primary/5" : "border-border",
                )}
              >
                <div>
                  <p className="font-semibold">Main</p>
                  <p className="text-[10px] text-muted-foreground">Primary composition</p>
                </div>
                {activeVariationId !== null && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-[10px]"
                    onClick={() => selectVariation(null)}
                  >
                    Restore
                  </Button>
                )}
              </div>

              {variations.map((v) => (
                <div
                  key={v.id}
                  className={cn(
                    "p-2.5 rounded-lg border text-xs space-y-1",
                    activeVariationId === v.id ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{v.name}</span>
                    <div className="flex gap-1">
                      {activeVariationId !== v.id ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[10px]"
                          onClick={() => selectVariation(v.id)}
                        >
                          Preview
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="h-6 px-2 text-[10px]"
                          onClick={() => applyVariation(v.id)}
                        >
                          Apply
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-1 text-destructive hover:bg-destructive/10"
                        onClick={() => deleteVariation(v.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                  {v.description && (
                    <p className="text-[10px] text-muted-foreground">{v.description}</p>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-2 m-0">
            {tasksList.length === 0 ? (
              <p className="text-xs text-muted-foreground/60 italic text-center py-10">
                No tasks for this song.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {tasksList.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center gap-2.5 p-2.5 bg-accent/20 rounded border border-border text-xs"
                  >
                    <Checkbox
                      checked={task.done}
                      onCheckedChange={(checked) => onToggleTask(task.id, checked === true)}
                    />
                    <span
                      className={
                        task.done ? "text-muted-foreground line-through" : "text-foreground"
                      }
                    >
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="splits" className="space-y-3 m-0">
            {splitSheetData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-border pb-2">
                  <span className="font-semibold flex items-center gap-1">
                    <PieChart className="size-3.5 text-primary" /> Ownership
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase">
                    {splitSheetData.finalized ? "Finalized" : "Draft"}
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
              <p className="text-xs text-muted-foreground/60 italic text-center py-10">
                No splits defined.
              </p>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
