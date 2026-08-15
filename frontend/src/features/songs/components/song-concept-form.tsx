import { useState } from "react";
import { useCanvasStore } from "@/features/canvas/canvas-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Edit2, Check, X } from "lucide-react";

export function SongConceptForm() {
  const { musicalDocument, updateConcept } = useCanvasStore();
  const concept = musicalDocument.concept || {};

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    theme: concept.theme || "",
    mood: concept.mood || "",
    pointOfView: concept.pointOfView || "",
    conflict: concept.conflict || "",
    imagery: concept.imagery?.join(", ") || "",
    keyPhrases: concept.keyPhrases?.join(", ") || "",
  });

  const handleSave = () => {
    updateConcept({
      theme: formData.theme.trim() || undefined,
      mood: formData.mood.trim() || undefined,
      pointOfView: formData.pointOfView.trim() || undefined,
      conflict: formData.conflict.trim() || undefined,
      imagery: formData.imagery
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      keyPhrases: formData.keyPhrases
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      theme: concept.theme || "",
      mood: concept.mood || "",
      pointOfView: concept.pointOfView || "",
      conflict: concept.conflict || "",
      imagery: concept.imagery?.join(", ") || "",
      keyPhrases: concept.keyPhrases?.join(", ") || "",
    });
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between group">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Song Concept
          </h3>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setIsEditing(true)}
          >
            <Edit2 className="size-3 mr-1" />
            Edit
          </Button>
        </div>

        {Object.keys(concept).length === 0 ? (
          <div className="text-xs text-muted-foreground italic">
            No concept defined. Pre-writing constraints help guide your lyric ideas.
          </div>
        ) : (
          <div className="space-y-2">
            {concept.theme && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">Theme:</span>
                {concept.theme}
              </div>
            )}
            {concept.mood && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">Mood:</span>
                {concept.mood}
              </div>
            )}
            {concept.pointOfView && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">POV:</span>
                {concept.pointOfView}
              </div>
            )}
            {concept.conflict && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">Conflict:</span>
                {concept.conflict}
              </div>
            )}
            {concept.imagery && concept.imagery.length > 0 && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">Imagery:</span>
                {concept.imagery.join(", ")}
              </div>
            )}
            {concept.keyPhrases && concept.keyPhrases.length > 0 && (
              <div className="text-xs">
                <span className="text-muted-foreground mr-1">Key Phrases:</span>
                {concept.keyPhrases.join(", ")}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 bg-accent/20 p-3 rounded-lg border border-border">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-primary">
          Edit Concept
        </h3>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={handleCancel}>
            <X className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-success"
            onClick={handleSave}
          >
            <Check className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">Theme</Label>
          <Input
            value={formData.theme}
            onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
            className="h-7 text-xs"
            placeholder="e.g. Loss and memory"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">Mood</Label>
          <Input
            value={formData.mood}
            onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
            className="h-7 text-xs"
            placeholder="e.g. Melancholic but hopeful"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">Point of View</Label>
          <Input
            value={formData.pointOfView}
            onChange={(e) => setFormData({ ...formData, pointOfView: e.target.value })}
            className="h-7 text-xs"
            placeholder="e.g. First person"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">Conflict</Label>
          <Input
            value={formData.conflict}
            onChange={(e) => setFormData({ ...formData, conflict: e.target.value })}
            className="h-7 text-xs"
            placeholder="e.g. Wanting someone to return vs knowing they won't"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">
            Imagery (comma separated)
          </Label>
          <Textarea
            value={formData.imagery}
            onChange={(e) => setFormData({ ...formData, imagery: e.target.value })}
            className="min-h-12 text-xs resize-none"
            placeholder="e.g. rain, empty rooms, fading photographs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] uppercase text-muted-foreground">
            Key Phrases (comma separated)
          </Label>
          <Textarea
            value={formData.keyPhrases}
            onChange={(e) => setFormData({ ...formData, keyPhrases: e.target.value })}
            className="min-h-12 text-xs resize-none"
            placeholder="e.g. I waited, come back"
          />
        </div>
      </div>
      <Button onClick={handleSave} size="sm" className="w-full text-xs h-7 mt-2">
        Save Concept
      </Button>
    </div>
  );
}
