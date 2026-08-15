import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class SongConcept {
  @Prop() theme?: string;
  @Prop() mood?: string;
  @Prop() pointOfView?: string;
  @Prop() narrator?: string;
  @Prop() conflict?: string;
  @Prop() desiredFeeling?: string;
  @Prop({ type: [String] }) imagery?: string[];
  @Prop({ type: [String] }) keyPhrases?: string[];
  @Prop({ type: [String] }) wordsToAvoid?: string[];
  @Prop({ type: [String] }) references?: string[];
}

@Schema({ _id: false })
export class Tempo {
  @Prop({ required: true }) bpm: number;
  @Prop() swing?: number;
  @Prop() description?: string;
}

@Schema({ _id: false })
export class TimeSignature {
  @Prop({ required: true }) numerator: number;
  @Prop({ required: true }) denominator: number;
}

@Schema({ _id: false })
export class KeySignature {
  @Prop({ required: true }) root: string;
  @Prop({ required: true }) scale: string;
}

@Schema({ _id: false })
export class Section {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) type: string;
  @Prop({ required: true }) label: string;
  @Prop({ required: true }) startMeasure: number;
  @Prop({ required: true }) endMeasure: number;
  @Prop() color?: string;
}

@Schema({ _id: false })
export class MusicalNote {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) midi: number;
  @Prop({ required: true }) startTick: number;
  @Prop({ required: true }) durationTicks: number;
  @Prop({ required: true }) velocity: number;
  @Prop({ required: true }) measure: number;
  @Prop({ required: true }) beat: number;
  @Prop() tied?: boolean;
}

@Schema({ _id: false })
export class Measure {
  @Prop({ required: true }) number: number;
  @Prop({ required: true }) startTick: number;
  @Prop({ type: TimeSignature, required: true }) timeSignature: TimeSignature;
  @Prop() sectionId?: string;
}

@Schema({ _id: false })
export class Chord {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) root: string;
  @Prop({ required: true }) quality: string;
  @Prop({ required: true }) measure: number;
  @Prop({ required: true }) beat: number;
  @Prop({ required: true }) duration: number;
  @Prop() bass?: string;
}

@Schema({ _id: false })
export class Syllable {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) text: string;
  @Prop() stress?: string;
}

@Schema({ _id: false })
export class LyricWord {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) text: string;
  @Prop({ type: [SchemaFactory.createForClass(Syllable)], default: [] }) syllables: Syllable[];
}

@Schema({ _id: false })
export class LyricLine {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) sectionId: string;
  @Prop({ required: true }) lineIndex: number;
  @Prop({ type: [SchemaFactory.createForClass(LyricWord)], default: [] }) words: LyricWord[];
  @Prop({ required: true }) rawText: string;
}

@Schema({ _id: false })
export class LyricNoteAlignment {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) syllableId: string;
  @Prop({ type: [String], required: true }) noteIds: string[];
  @Prop({ required: true }) type: string;
}

@Schema({ _id: false })
export class AnalysisInsight {
  @Prop({ required: true }) id: string;
  @Prop({ required: true }) type: string;
  @Prop({ required: true }) severity: string;
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) description: string;
  @Prop() syllableId?: string;
  @Prop() noteId?: string;
  @Prop() chordId?: string;
  @Prop() sectionId?: string;
  @Prop() measure?: number;
}

@Schema({ _id: false })
export class SongAnalysis {
  @Prop({ required: true }) status: string;
  @Prop({ type: [SchemaFactory.createForClass(AnalysisInsight)], default: [] }) insights: AnalysisInsight[];
  @Prop() melodicContour?: string;
  @Prop({ type: [String] }) hookCandidates?: string[];
  @Prop() updatedAt?: string;
}

@Schema({ _id: false })
export class MusicalDocument {
  @Prop({ required: true }) songId: string;
  @Prop({ type: Tempo, required: true }) tempo: Tempo;
  @Prop({ type: TimeSignature, required: true }) timeSignature: TimeSignature;
  @Prop({ type: KeySignature, required: true }) keySignature: KeySignature;
  @Prop({ required: true, default: 480 }) ppqn: number;
  @Prop({ type: SongConcept }) concept?: SongConcept;
  @Prop({ type: [SchemaFactory.createForClass(Section)], default: [] }) sections: Section[];
  @Prop({ type: [SchemaFactory.createForClass(Measure)], default: [] }) measures: Measure[];
  @Prop({ type: [SchemaFactory.createForClass(MusicalNote)], default: [] }) notes: MusicalNote[];
  @Prop({ type: [SchemaFactory.createForClass(Chord)], default: [] }) chords: Chord[];
  @Prop({ type: [SchemaFactory.createForClass(LyricLine)], default: [] }) lyrics: LyricLine[];
  @Prop({ type: [SchemaFactory.createForClass(LyricNoteAlignment)], default: [] }) alignments: LyricNoteAlignment[];
  @Prop({ type: SongAnalysis }) analysis?: SongAnalysis;
}

export const MusicalDocumentSchema = SchemaFactory.createForClass(MusicalDocument);
