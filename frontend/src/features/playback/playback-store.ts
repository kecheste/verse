/**
 * Verse — Playback State Store
 *
 * Canonical musical clock. All time-dependent components consume this.
 * No component should independently calculate musical timing.
 */

import { create } from "zustand";

export interface PlaybackState {
  // Transport
  isPlaying: boolean;
  isLooping: boolean;
  loopStart: number; /* tick */
  loopEnd: number; /* tick */

  // Position
  currentTick: number;
  currentMeasure: number;
  currentBeat: number;
  currentTime: number; /* seconds from start */

  // Song metadata (drives timing calculations)
  tempo: number; /* BPM */
  ppqn: number; /* pulses per quarter note */
  beatsPerMeasure: number;

  // Actions
  play: () => void;
  pause: () => void;
  stop: () => void;
  seek: (tick: number) => void;
  setTempo: (bpm: number) => void;
  setLoop: (start: number, end: number, enabled: boolean) => void;
  tick: (deltaTicks: number) => void; /* called by audio engine each frame */
  syncSong: (bpm: number, ppqn: number, beatsPerMeasure: number) => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => ({
  isPlaying: false,
  isLooping: false,
  loopStart: 0,
  loopEnd: 0,
  currentTick: 0,
  currentMeasure: 1,
  currentBeat: 1,
  currentTime: 0,
  tempo: 120,
  ppqn: 480,
  beatsPerMeasure: 4,

  play: () => set({ isPlaying: true }),

  pause: () => set({ isPlaying: false }),

  stop: () =>
    set({
      isPlaying: false,
      currentTick: 0,
      currentMeasure: 1,
      currentBeat: 1,
      currentTime: 0,
    }),

  seek: (tick) => {
    const { ppqn, beatsPerMeasure } = get();
    const totalBeats = tick / ppqn;
    const measure = Math.floor(totalBeats / beatsPerMeasure) + 1;
    const beat = Math.floor(totalBeats % beatsPerMeasure) + 1;
    const secondsPerBeat = 60 / get().tempo;
    const currentTime = totalBeats * secondsPerBeat;
    set({ currentTick: tick, currentMeasure: measure, currentBeat: beat, currentTime });
  },

  setTempo: (bpm) => set({ tempo: bpm }),

  setLoop: (start, end, enabled) => set({ loopStart: start, loopEnd: end, isLooping: enabled }),

  tick: (deltaTicks) => {
    const state = get();
    if (!state.isPlaying) return;

    let nextTick = state.currentTick + deltaTicks;

    // Loop handling
    if (state.isLooping && state.loopEnd > state.loopStart && nextTick >= state.loopEnd) {
      nextTick = state.loopStart + (nextTick - state.loopEnd);
    }

    const totalBeats = nextTick / state.ppqn;
    const measure = Math.floor(totalBeats / state.beatsPerMeasure) + 1;
    const beat = Math.floor(totalBeats % state.beatsPerMeasure) + 1;
    const secondsPerBeat = 60 / state.tempo;
    const currentTime = totalBeats * secondsPerBeat;

    set({
      currentTick: nextTick,
      currentMeasure: measure,
      currentBeat: beat,
      currentTime,
    });
  },

  syncSong: (bpm, ppqn, beatsPerMeasure) => set({ tempo: bpm, ppqn, beatsPerMeasure }),
}));
