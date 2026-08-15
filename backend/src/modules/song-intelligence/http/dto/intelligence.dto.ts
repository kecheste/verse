import { ApiProperty } from '@nestjs/swagger';

export class SuggestChordDto {
  @ApiProperty({ description: 'The current chord context (e.g. Am)' })
  currentChord?: string;

  @ApiProperty({ description: 'The musical key (e.g. C major)' })
  key: string;

  @ApiProperty({ description: 'Preceding chords for context', required: false, type: [String] })
  contextChords?: string[];

  @ApiProperty({ description: 'Desired mode: Safe, Interesting, Unexpected, Experimental', default: 'Safe' })
  mode?: string;
}

export class SuggestRhymeDto {
  @ApiProperty({ description: 'The word to find rhymes for' })
  word: string;

  @ApiProperty({ description: 'The current song theme or concept for semantic sorting', required: false })
  themeContext?: string;
}

export class SuggestLineDto {
  @ApiProperty({ description: 'The original line of lyric' })
  originalLine: string;

  @ApiProperty({ description: 'Action to perform: improve imagery, find rhyme, change syllables, etc.' })
  action: string;

  @ApiProperty({ description: 'Contextual constraints (target syllables, preserve meaning, etc.)', required: false })
  constraints?: Record<string, any>;
}
