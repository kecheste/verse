import { useEffect, useRef, useState } from "react";
import { Play, Pause, Square, Repeat, Music, Clock } from "lucide-react";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { useCanvasStore } from "../canvas-store";
import { Button } from "@/components/ui/button";
import {
  TempoIndicator,
  KeySignatureBadge,
  TimeSignatureDisplay,
} from "@/components/music/primitives";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function PlaybackBar() {
  const {
    isPlaying,
    isLooping,
    currentTick,
    currentMeasure,
    currentBeat,
    currentTime,
    tempo,
    ppqn,
    beatsPerMeasure,
    play,
    pause,
    stop,
    seek,
    setTempo,
    setLoop,
    tick,
  } = usePlaybackStore();

  const { musicalDocument } = useCanvasStore();
  
  const [bpmOpen, setBpmOpen] = useState(false);
  const [tempBpm, setTempBpm] = useState(tempo.toString());

  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Sync song settings to playback clock
  useEffect(() => {
    if (musicalDocument?.tempo?.bpm) {
      usePlaybackStore
        .getState()
        .syncSong(
          musicalDocument.tempo.bpm || 120,
          musicalDocument.ppqn || 480,
          musicalDocument.timeSignature?.numerator || 4,
        );
    }
  }, [musicalDocument]);

  // Real-time ticking system when playing
  useEffect(() => {
    if (!isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      lastTimeRef.current = null;
      return;
    }

    const onTick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const deltaMs = now - lastTimeRef.current;
        // Calculate ticks elapsed:
        // ticksPerSec = (BPM / 60) * PPQN
        const ticksPerSec = (tempo / 60) * ppqn;
        const deltaTicks = (deltaMs / 1000) * ticksPerSec;
        tick(deltaTicks);
      }
      lastTimeRef.current = now;
      animationFrameRef.current = requestAnimationFrame(onTick);
    };

    animationFrameRef.current = requestAnimationFrame(onTick);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, tempo, ppqn, tick]);

  // Format time (e.g. 0:12)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  // Keyboard shortcut Space for play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const active = document.activeElement;
        const isEditable =
          active &&
          (active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.getAttribute("contenteditable") === "true");

        if (!isEditable) {
          e.preventDefault();
          if (isPlaying) {
            pause();
          } else {
            play();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, play, pause]);

  return (
    <div className="transport-bar select-none">
      {/* Controls Group */}
      <div className="flex items-center gap-1">
        {isPlaying ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={pause}
            aria-label="Pause"
            className="size-8 text-primary hover:text-primary hover:bg-primary/10"
          >
            <Pause className="size-4 fill-current" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={play}
            aria-label="Play"
            className="size-8 text-primary hover:text-primary hover:bg-primary/10"
          >
            <Play className="size-4 fill-current" />
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={stop}
          aria-label="Stop"
          className="size-8 text-muted-foreground hover:text-foreground"
        >
          <Square className="size-4 fill-current" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLoop(0, 1920, !isLooping)}
          aria-label="Toggle loop"
          className={`size-8 ${isLooping ? "text-primary bg-primary/8" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Repeat className="size-4" />
        </Button>
      </div>

      <div className="h-4 w-px bg-border" />

      {/* Musical Clock Group */}
      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground"
          title="Musical position: Measure . Beat"
        >
          <Music className="size-3 text-muted-foreground/60" />
          <span className="tabular-nums font-semibold text-foreground">{currentMeasure}</span>
          <span className="opacity-40">.</span>
          <span className="tabular-nums font-semibold text-foreground">{currentBeat}</span>
        </div>

        <div
          className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground"
          title="Time elapsed"
        >
          <Clock className="size-3 text-muted-foreground/60" />
          <span className="tabular-nums text-foreground">{formatTime(currentTime)}</span>
        </div>
      </div>

      <div className="h-4 w-px bg-border" />

      {/* Progress / Timeline slider track */}
      <div
        className="flex-1 h-1.5 bg-border rounded-full relative cursor-pointer group"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const percent = (e.clientX - rect.left) / rect.width;
          const maxTick = 16 * ppqn; // 16 measures default width for timeline
          seek(Math.round(percent * maxTick));
        }}
      >
        <div
          className="absolute top-0 bottom-0 left-0 bg-primary/60 rounded-full group-hover:bg-primary transition-colors"
          style={{ width: `${Math.min((currentTick / (16 * ppqn)) * 100, 100)}%` }}
        />
        {/* Playhead thumb representation */}
        <div
          className="absolute top-1/2 -translate-y-1/2 size-3 bg-primary rounded-full shadow-md scale-0 group-hover:scale-100 transition-transform pointer-events-none"
          style={{ left: `${Math.min((currentTick / (16 * ppqn)) * 100, 100)}%` }}
        />
      </div>

      <div className="h-4 w-px bg-border" />

      {/* Song configuration primitives */}
      <div className="flex items-center gap-4">
        <TimeSignatureDisplay
          numerator={beatsPerMeasure}
          denominator={musicalDocument.timeSignature?.denominator ?? 4}
        />

        <TempoIndicator
          bpm={tempo}
          onClick={() => {
            setTempBpm(tempo.toString());
            setBpmOpen(true);
          }}
        />

        <KeySignatureBadge
          musicalKey={`${musicalDocument.keySignature?.root ?? "C"} ${musicalDocument.keySignature?.scale ?? "major"}`}
        />
      </div>

      <Dialog open={bpmOpen} onOpenChange={setBpmOpen}>
        <DialogContent className="max-w-[320px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Adjust Tempo</DialogTitle>
            <DialogDescription>
              Enter a new BPM value between 20 and 300.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="number"
              min={20}
              max={300}
              value={tempBpm}
              onChange={(e) => setTempBpm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const val = parseInt(tempBpm, 10);
                  if (!isNaN(val) && val >= 20 && val <= 300) {
                    setTempo(val);
                    setBpmOpen(false);
                  }
                }
              }}
              className="text-center font-mono text-lg"
              autoFocus
            />
          </div>
          <DialogFooter className="flex-row gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => setBpmOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const val = parseInt(tempBpm, 10);
                if (!isNaN(val) && val >= 20 && val <= 300) {
                  setTempo(val);
                  setBpmOpen(false);
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
