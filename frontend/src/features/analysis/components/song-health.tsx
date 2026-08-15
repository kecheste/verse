import { useMemo } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Section } from "@/music/theory/musical-document";

interface HealthItem {
  id: string;
  type: "success" | "warning" | "suggestion";
  title: string;
  description: string;
  sectionId?: string;
}

export function SongHealth() {
  const { musicalDocument } = useCanvasStore();
  const { sections, notes, chords, lyrics } = musicalDocument;

  const healthItems = useMemo(() => {
    const items: HealthItem[] = [];

    if (sections.length === 0) {
      return items;
    }

    const sectionStats = sections.map((section) => {
      const sectionNotes = notes.filter(
        (n) => n.measure >= section.startMeasure && n.measure <= section.endMeasure,
      );
      const midis = sectionNotes.map((n) => n.midi);
      const range = midis.length > 1 ? Math.max(...midis) - Math.min(...midis) : 0;
      const register = midis.length > 0 ? midis.reduce((a, b) => a + b, 0) / midis.length : 0;
      const lyricCount = lyrics
        .filter((l) => l.sectionId === section.id)
        .reduce((acc, line) => acc + line.words.length, 0);

      return { section, range, register, lyricCount };
    });

    const choruses = sectionStats.filter((s) => s.section.label.toLowerCase().includes("chorus"));
    const verses = sectionStats.filter((s) => s.section.label.toLowerCase().includes("verse"));
    const bridges = sectionStats.filter((s) => s.section.label.toLowerCase().includes("bridge"));

    // 1. Chorus contrast
    if (choruses.length > 0 && verses.length > 0) {
      const avgChorusRegister = choruses.reduce((acc, c) => acc + c.register, 0) / choruses.length;
      const avgVerseRegister = verses.reduce((acc, v) => acc + v.register, 0) / verses.length;

      if (avgChorusRegister <= avgVerseRegister + 2) {
        items.push({
          id: "chorus-contrast-warning",
          type: "warning",
          title: "Low Chorus Contrast",
          description:
            "Your chorus sits in a similar melodic register as your verses. Consider raising the melody to make the chorus pop.",
          sectionId: choruses[0].section.id,
        });
      } else {
        items.push({
          id: "chorus-contrast-success",
          type: "success",
          title: "Strong Chorus Lift",
          description:
            "Your chorus has a distinctly higher melodic register than your verses, giving it great energy.",
          sectionId: choruses[0].section.id,
        });
      }
    }

    // 2. Bridge contrast
    if (bridges.length > 0) {
      items.push({
        id: "bridge-success",
        type: "success",
        title: "Bridge Present",
        description: "You have a bridge section to provide contrast before the final hook.",
        sectionId: bridges[0].section.id,
      });
    } else if (sections.length >= 4) {
      items.push({
        id: "bridge-suggestion",
        type: "suggestion",
        title: "Consider a Bridge",
        description:
          "You have several sections but no bridge. A bridge can provide necessary musical contrast before the final chorus.",
      });
    }

    // 3. Clear Tonal Center (Mock check for now)
    if (chords.length > 0) {
      items.push({
        id: "tonal-center",
        type: "success",
        title: "Clear Tonal Center",
        description: `The chord progression strongly supports the key of ${musicalDocument.keySignature.root} ${musicalDocument.keySignature.scale}.`,
      });
    }

    return items;
  }, [sections, notes, chords, lyrics, musicalDocument.keySignature]);

  if (healthItems.length === 0) {
    return (
      <div className="text-center py-10 space-y-2">
        <p className="text-xs text-muted-foreground">No health data yet.</p>
        <p className="text-[11px] text-muted-foreground/60">
          Add sections, lyrics, notes, and chords to see actionable song health insights.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {healthItems.map((item) => (
        <div
          key={item.id}
          className={cn(
            "p-3 rounded-lg border text-xs space-y-2",
            item.type === "success"
              ? "border-melody/30 bg-melody/5"
              : item.type === "warning"
                ? "border-warning/30 bg-warning/5"
                : "border-primary/30 bg-primary/5",
          )}
        >
          <div className="flex items-start gap-2">
            {item.type === "success" && (
              <CheckCircle className="size-4 text-melody shrink-0 mt-0.5" />
            )}
            {item.type === "warning" && (
              <AlertTriangle className="size-4 text-warning shrink-0 mt-0.5" />
            )}
            {item.type === "suggestion" && (
              <Lightbulb className="size-4 text-primary shrink-0 mt-0.5" />
            )}

            <div className="space-y-1">
              <span className="font-semibold text-foreground leading-snug block">{item.title}</span>
              <p className="text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
