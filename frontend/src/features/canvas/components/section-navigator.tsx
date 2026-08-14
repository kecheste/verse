import { useCanvasStore } from "../canvas-store";
import { usePlaybackStore } from "@/features/playback/playback-store";
import { cn } from "@/lib/utils";

export function SectionNavigator() {
  const { musicalDocument, selectedSectionId, setSelectedSectionId } = useCanvasStore();
  const { currentMeasure, seek, ppqn, beatsPerMeasure } = usePlaybackStore();

  const sections = musicalDocument.sections;

  const handleSectionClick = (sectionId: string, startMeasure: number) => {
    setSelectedSectionId(sectionId);
    // Seek playhead to the beginning of the section
    const targetBeat = (startMeasure - 1) * beatsPerMeasure;
    const targetTick = targetBeat * ppqn;
    seek(targetTick);
  };

  if (!sections || sections.length === 0) {
    return (
      <div className="section-strip h-12 flex items-center px-4 text-xs text-muted-foreground/60 italic select-none">
        No sections defined. Create a section header like [Verse 1] in your lyrics to define song
        structure.
      </div>
    );
  }

  // Calculate total measures for percentage widths
  const maxMeasure = Math.max(...sections.map((s) => s.endMeasure), 8);

  return (
    <div className="section-strip h-12 border-b border-border bg-surface select-none relative flex">
      {sections.map((section) => {
        const isActive =
          currentMeasure >= section.startMeasure && currentMeasure < section.endMeasure;
        const isSelected = selectedSectionId === section.id;

        // Calculate dynamic width based on measure duration
        const duration = section.endMeasure - section.startMeasure;
        const flexGrow = Math.max(duration, 1);

        return (
          <button
            key={section.id}
            onClick={() => handleSectionClick(section.id, section.startMeasure)}
            style={{ flex: `${flexGrow} 0 0` }}
            className={cn(
              "section-chip text-left relative overflow-hidden transition-all border-r border-border h-full flex flex-col justify-center px-3 gap-0.5",
              isActive && "bg-accent/40 text-foreground",
              isSelected && "ring-1 ring-primary/50 bg-primary/5",
              !isActive && !isSelected && "hover:bg-accent/20 text-muted-foreground",
            )}
          >
            {/* Top Indicator Line */}
            <span
              className={cn(
                "absolute top-0 left-0 right-0 h-1 transition-all",
                section.type === "chorus"
                  ? "bg-primary"
                  : section.type === "verse"
                    ? "bg-melody"
                    : section.type === "bridge"
                      ? "bg-harmony"
                      : "bg-muted-foreground/30",
                isActive ? "opacity-100" : "opacity-40",
              )}
            />

            <div className="flex items-center justify-between w-full">
              <span className="font-display font-medium text-xs tracking-tight truncate">
                {section.label}
              </span>
              <span className="font-mono text-[9px] text-muted-foreground/60">
                m.{section.startMeasure}
              </span>
            </div>

            <span className="font-mono text-[9px] text-muted-foreground/40 leading-none">
              {duration} {duration === 1 ? "measure" : "measures"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
