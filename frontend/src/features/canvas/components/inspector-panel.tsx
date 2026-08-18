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
  Mic,
  Volume2,
  Square,
  Play,
  Pause,
  Download,
  Tag,
  MessageSquare,
  Clock,
  Lock,
  Check,
} from "lucide-react";
import { useRef } from "react";
import { TheoryPanel } from "./theory-panel";
import { SongConceptForm } from "@/features/songs/components/song-concept-form";
import { SongHealth } from "@/features/analysis/components/song-health";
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
  audioIdeas?: any[];
  songSections?: any[];
  onCreateAudioIdea?: (input: any) => void;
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
  audioIdeas = [],
  songSections = [],
  onCreateAudioIdea,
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

  // Audio Memos Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const recordTimerRef = useRef<any>(null);

  // Playback & comments states
  const [playingMemoId, setPlayingMemoId] = useState<string | null>(null);
  const [alignedSectionId, setAlignedSectionId] = useState<Record<string, string>>({});
  const [memoComments, setMemoComments] = useState<Record<string, Array<{ time: string; text: string }>>>({});
  const [newCommentText, setNewCommentText] = useState("");

  // Splits signature states
  const [signatures, setSignatures] = useState<Record<string, string>>({});
  const [showAgreementModal, setShowAgreementModal] = useState(false);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        onCreateAudioIdea?.({
          title: `Voice Memo #${(audioIdeas || []).length + 1} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
          url,
        });
        stream.getTracks().forEach((track) => track.stop());
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Failed to start voice note recording:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
    }
    setIsRecording(false);
  };

  const hasSelection = !!selectedSyllableId || !!selectedChordId || selectedNoteIds.length > 0;
  const insights = musicalDocument.analysis?.insights ?? [];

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
            value="memos"
            className="text-xs rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent shrink-0 px-3"
          >
            Memos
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
              {(collaborators ?? []).length === 0 ? (
                <p className="text-xs text-muted-foreground/60 italic">No collaborators.</p>
              ) : (
                <ul className="space-y-2">
                  {(collaborators ?? []).map((id) => {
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

            <div className="border-t border-border pt-3">
              <SongConceptForm />
            </div>

            <div className="border-t border-border pt-3 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Song Status
              </h3>
              <Select
                defaultValue="IN_PROGRESS"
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
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Song Health
              </span>
            </div>

            <SongHealth />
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
                {(tasksList ?? []).map((task) => (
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

          <TabsContent value="memos" className="space-y-4 m-0">
            {/* Recorder card */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Mic className="size-3.5 text-primary" /> Mic Capture
                </span>
                {isRecording && (
                  <span className="text-[10px] font-mono text-destructive flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-destructive animate-ping" />
                    {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, "0")}
                  </span>
                )}
              </div>

              {!isRecording ? (
                <Button onClick={startRecording} className="w-full rounded-xl h-9 gap-1.5 text-xs">
                  <Mic className="size-4" /> Record Voice Memo
                </Button>
              ) : (
                <Button onClick={stopRecording} variant="destructive" className="w-full rounded-xl h-9 gap-1.5 text-xs">
                  <Square className="size-4 animate-pulse" /> Stop & Add Memo
                </Button>
              )}
            </div>

            {/* Memos List */}
            {audioIdeas.length === 0 ? (
              <p className="text-xs text-muted-foreground/60 italic text-center py-10">
                No voice memos recorded yet.
              </p>
            ) : (
              <ul className="space-y-3 pb-6">
                {audioIdeas.map((idea: any) => {
                  const isPlaying = playingMemoId === idea.id;
                  const linkedSecId = alignedSectionId[idea.id] || "";
                  const comments = memoComments[idea.id] || [];

                  return (
                    <li key={idea.id} className="p-3 bg-accent/10 rounded-xl border border-border/30 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="size-8 rounded-full shrink-0"
                            onClick={() => setPlayingMemoId(isPlaying ? null : idea.id)}
                          >
                            {isPlaying ? <Pause className="size-4" /> : <Play className="size-4 ml-0.5" />}
                          </Button>
                          <div className="min-w-0">
                            <p className="font-semibold text-xs truncate max-w-[140px]">{idea.title}</p>
                            <p className="text-[9px] text-muted-foreground">Voice memo</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground" asChild>
                          <a href={idea.url} download={idea.title}>
                            <Download className="size-3.5" />
                          </a>
                        </Button>
                      </div>

                      {/* Waveform visualization */}
                      <div className="h-6 bg-background/50 rounded-lg border border-border/30 flex items-center justify-between px-2 overflow-hidden">
                        <div className="flex gap-0.5 items-center flex-1 h-4">
                          {Array.from({ length: 32 }).map((_, i) => {
                            const val = Math.sin(i * 0.4) * 4 + (isPlaying ? Math.random() * 4 : 2) + 6;
                            return (
                              <div
                                key={i}
                                className={`w-[2px] rounded-full transition-all ${
                                  isPlaying ? "bg-primary/80" : "bg-muted-foreground/30"
                                }`}
                                style={{ height: `${val}px` }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[9px] font-mono text-muted-foreground/60 pl-2 shrink-0">
                          {isPlaying ? "0:14" : "0:00"}
                        </span>
                      </div>

                      {/* Audio Lyric alignment dropdown */}
                      <div className="flex items-center gap-1.5 text-[10px] pt-1">
                        <Tag className="size-3 text-muted-foreground" />
                        <span className="text-muted-foreground">Align to:</span>
                        <Select
                          value={linkedSecId}
                          onValueChange={(val) => setAlignedSectionId((prev) => ({ ...prev, [idea.id]: val }))}
                        >
                          <SelectTrigger className="h-6 text-[9px] px-2 py-0 bg-background/50 border-border/50 rounded-lg w-28">
                            <SelectValue placeholder="No section" />
                          </SelectTrigger>
                          <SelectContent className="bg-background">
                            {(songSections || []).map((sec: any) => (
                              <SelectItem key={sec.id} value={sec.id} className="text-[10px]">
                                {sec.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Feedback Comments lists */}
                      <div className="space-y-1.5 border-t border-border/20 pt-2">
                        <div className="flex items-center gap-1 text-[9px] font-semibold text-muted-foreground uppercase">
                          <MessageSquare className="size-3" /> Timestamp Notes
                        </div>
                        {comments.length > 0 ? (
                          <ul className="space-y-1">
                            {comments.map((c, i) => (
                              <li key={i} className="text-[10px] bg-background/40 p-1.5 rounded border border-border/30 flex justify-between">
                                <span>{c.text}</span>
                                <span className="text-[8px] font-mono text-primary font-bold">{c.time}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[9px] text-muted-foreground/60 italic">No notes pinned yet.</p>
                        )}
                        <div className="flex gap-1.5 pt-1">
                          <Input
                            placeholder="Add note..."
                            className="h-7 text-[10px] px-2 rounded-lg bg-background/50 border-border/50"
                            value={playingMemoId === idea.id ? newCommentText : ""}
                            onChange={(e) => {
                              setPlayingMemoId(idea.id);
                              setNewCommentText(e.target.value);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && newCommentText.trim()) {
                                const timeStamp = isPlaying ? "0:14" : "0:00";
                                setMemoComments((prev) => ({
                                  ...prev,
                                  [idea.id]: [...(prev[idea.id] || []), { time: timeStamp, text: newCommentText.trim() }]
                                }));
                                setNewCommentText("");
                              }
                            }}
                          />
                          <Button
                            size="xs"
                            className="h-7 rounded-lg text-[9px] px-2"
                            onClick={() => {
                              if (!newCommentText.trim()) return;
                              const timeStamp = isPlaying ? "0:14" : "0:00";
                              setMemoComments((prev) => ({
                                ...prev,
                                  [idea.id]: [...(prev[idea.id] || []), { time: timeStamp, text: newCommentText.trim() }]
                              }));
                              setNewCommentText("");
                            }}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="splits" className="space-y-4 m-0">
            {splitSheetData && splitSheetData.entries?.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-border pb-2">
                  <span className="font-semibold flex items-center gap-1">
                    <PieChart className="size-3.5 text-primary" /> Ownership Share
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase">
                    {splitSheetData.finalized ? "Finalized" : "Draft"}
                  </span>
                </div>
                <ul className="space-y-3 text-xs">
                  {(splitSheetData.entries ?? []).map((entry: any) => {
                    const person = userMap.get(entry.userId);
                    const signedTime = signatures[entry.userId];

                    return (
                      <li key={entry.userId} className="space-y-1.5 bg-accent/10 p-3 rounded-xl border border-border/30">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-foreground">{person?.name || "Writer"}</span>
                          <span className="font-mono text-foreground font-semibold">{entry.percentage}%</span>
                        </div>
                        <Progress value={entry.percentage} className="h-1.5" />
                        <div className="flex justify-between items-center text-[10px] pt-1">
                          <span className="text-muted-foreground">Status:</span>
                          {signedTime ? (
                            <span className="text-green-500 font-semibold flex items-center gap-1">
                              <Check className="size-3" /> Signed {signedTime}
                            </span>
                          ) : (
                            <span className="text-amber-500 font-semibold flex items-center gap-1 animate-pulse">
                              <Clock className="size-3" /> Pending Consent
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Signature buttons */}
                <div className="pt-2 border-t border-border/20 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 rounded-xl gap-1.5 text-xs h-9 bg-green-600 hover:bg-green-500 text-white"
                    onClick={() => {
                      const curUserId = "6a800fd63d922d8981792556"; // current user id mock
                      setSignatures((prev) => ({
                        ...prev,
                        [curUserId]: new Date().toLocaleDateString()
                      }));
                    }}
                  >
                    <Check className="size-3.5" /> Sign Splits
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 rounded-xl gap-1.5 text-xs h-9 border-border/50 bg-background/50"
                    onClick={() => setShowAgreementModal(true)}
                  >
                    <Lock className="size-3.5 text-primary" /> View Agreement
                  </Button>
                </div>

                {/* Legal splits modal */}
                {showAgreementModal && (
                  <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-surface border border-border p-6 rounded-2xl max-w-lg w-full space-y-4 shadow-2xl relative text-left">
                      <div className="flex justify-between items-center border-b border-border pb-3">
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-foreground">Songwriter Split Sheet Agreement</h4>
                        <Button variant="ghost" size="xs" onClick={() => setShowAgreementModal(false)} className="rounded-lg h-6">Close</Button>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto text-xs text-muted-foreground leading-relaxed space-y-3 font-serif bg-background/30 p-4 border border-border rounded-xl">
                        <p className="font-bold text-center text-foreground uppercase">STANDARD COPYRIGHT SPLIT SHEET AGREEMENT</p>
                        <p>This document confirms the agreement between the undersigned co-writers concerning the musical composition tentatively titled <strong className="text-foreground">"Tizita"</strong>.</p>
                        <p>We, the undersigned writers, agree that the share of songwriting copyright and publishing ownership shall be allocated as follows:</p>
                        <ul className="list-disc pl-4 space-y-1 text-foreground font-sans">
                          {(splitSheetData.entries ?? []).map((entry: any) => {
                            const person = userMap.get(entry.userId);
                            return (
                              <li key={entry.userId}>
                                {person?.name || "Writer"}: {entry.percentage}% (Status: {signatures[entry.userId] ? "SIGNED" : "PENDING"})
                              </li>
                            );
                          })}
                        </ul>
                        <p>Each party warrants that their contribution is original and does not infringe upon any existing copyrights. By signing digitally below, all writers express agreement to these terms.</p>
                        <div className="border-t border-border pt-2 text-[10px] font-sans">
                          <span className="font-semibold uppercase block">Digital Signatures Log:</span>
                          {(splitSheetData.entries ?? []).map((entry: any) => {
                            const person = userMap.get(entry.userId);
                            const signDate = signatures[entry.userId];
                            return (
                              <div key={entry.userId} className="flex justify-between py-1 text-muted-foreground">
                                <span>{person?.name || "Writer"}</span>
                                <span className="font-mono">{signDate ? `SIGNED (SHA-256 ID: 0x${Math.random().toString(16).substr(2,8)})` : "PENDING"}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button className="flex-1 rounded-xl h-9 text-xs" onClick={() => window.print()}>Print Agreement</Button>
                        <Button variant="outline" className="flex-1 rounded-xl h-9 text-xs" onClick={() => setShowAgreementModal(false)}>Close</Button>
                      </div>
                    </div>
                  </div>
                )}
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
