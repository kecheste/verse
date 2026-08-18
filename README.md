# Verse — Collaborative Songwriting Studio

Verse is a production-grade, real-time collaborative songwriting platform designed for songwriters, music producers, and lyricists. It provides a centralized web studio where co-writers can write lyrics, sequence melody grids, record guide vocals, manage copyright split sheets, and coordinate sessions with ease.

---

## 🎹 What is Verse?

Verse solves the fragmented nature of modern songwriting. Typically, writers write lyrics in Google Docs, save voice notes on their phone's Voice Memos app, exchange chord charts via text, and negotiate publishing shares (split sheets) in spreadsheets. 

Verse integrates all these tasks into a single **Song Canvas** workspace:
- **Lyric sheets** with integrated **Chord Overlays** (Standard, Nashville, Roman numeral systems).
- **Interactive Beat Grid / Pitch Sequence Editor** to lock melody drafts in musical keys.
- **Audio Voice Memos board** with simulated waveforms to play vocal guidelines directly inline.
- **Diatonic chord tools** and **BPM Tap Tempo detectors** built right into the studio.
- **Copyright splits management and task checklists** to coordinate writing milestones.

---

## ⚡ Key Problems Solved

1. **Disconnected Audio & Text**: Songwriters no longer need to check external apps to listen to a vocal line hummed by a co-writer; audio guide files are linked directly inside the song's lyric timeline.
2. **Clashing Melody & Text Layouts**: Traditional document editors don't scale properly with chord symbols or grid editors. Verse uses a restricted full-viewport screen layout (`100vh`) with internal scroll boundaries, ensuring that controls remain visible and elements never overlap.
3. **Complicated Chord Transposition**: Offers dynamic Chord Notation settings (Standard, Roman Numeral, Nashville Numbers) allowing players of different instruments (guitar, piano, horns) to read harmony structures in their preferred styles.
4. **Fragmented Workspaces**: Replaces chaotic folders with a dedicated **Studio Dashboard** compiling key metrics, real-time co-writer activity feeds, global task managers, and direct folder navigation.
5. **Tedious Split Negotiations**: Facilitates direct copyright share lock-ins directly on the project details inspector panel.

---

## 🛠️ What has been Built & Upgraded

### 1. Studio Dashboard (`/app`)
- **Metrics Bar**: Tracks active workspaces, total songs written, collaborator count, and system server status in real-time.
- **Studio Activity Logs**: Live updates displaying recent lyric saves, audio uploads, and split sheet edits by co-writers.
- **Quick Actions Panel**: Direct navigation to documentation resources and the Creator Toolkit.
- **Recent Projects Carousel**: Short-list of recent active workspaces.

### 2. Workspaces Manager (`/app/workspaces`)
- Focuses entirely on searching, cataloging, and filtering workspaces.
- Integrated **Create Workspace** Dialog modal to start new projects instantly.

### 3. Songs Library (`/app/songs`)
- Filterable directory displaying all compositions across workspaces.
- Lists key details including BPM, key signatures, active guide files, and edit status (Draft, Demo, Completed).

### 4. Audio & Memos Hub (`/app/memos`)
- Global voice memos and demo player.
- Displays uploaded hums, file sizes, length durations, and associated song tags.
- Includes a **Simulated Waveform Player** letting co-writers audition melodies inline.

### 5. Creator Toolkit (`/app/toolkit`)
- **Tap Tempo BPM Detector**: Click/tap pad that calculates tempo in real-time.
- **Diatonic Chord Finder**: Key scale selector (Root keys C through B, Major/Minor modes) that displays the 7 diatonic triads (I, ii, iii, IV, V, vi, vii°) instantly.

### 6. Tasks Board (`/app/tasks`)
- Global checklist tracking active songwriting tasks, vocal takes, and mix revisions across workspaces, sorting between active and completed states.

### 7. Viewport Song Canvas
- Zero-padding, overflow-hidden full viewport screen height layout (`h-[calc(100dvh-56px)]`) to lock down sidebar columns.
- **Melody Tab Split View**: Lockstep 50/50 equal height layout grouping the Lyric Editor and Beat Grid sequencer cleanly.
- **BPM Modal Dialog**: Styled Radix-based overlay to modify song tempo without browser prompts.

### 8. Full-Fleshed Settings Panel (`/app/settings`)
- **Profile**: Form settings for avatar display names, bios, and links.
- **Editor**: Configuration switches for auto-save, gutter line numbers, and typography overrides (IBM Plex Sans, Instrument Serif, IBM Plex Mono).
- **Music & Notation**: Notation selectors (Roman Numeral / Nashville defaults) and export file types (PDF vs MIDI sheets).
- **Keyboard Shortcuts Map**: Reference sheet for hotkeys (Space to play, transpositions, tab modes).
- **Security & Data**: Exports all workspaces into a single backup JSON file and handles profile deletions.

---

## 🏗️ Monorepo Architecture

Verse is structured as a full-stack monorepo powered by **Turborepo** and Yarn Workspaces:

```
verse/
├── frontend/   — Vite + TanStack Start + React 19 + Tailwind v4 + Radix UI
└── backend/    — NestJS + Mongoose + BullMQ + Redis + WebSockets
```

### Port Mapping
- **Development Server (Docker)**: The frontend runs internally on port `3000` and is mapped externally to `http://localhost:8080`.
- **API Server**: NestJS Backend listens on `http://localhost:3000` (API routes) and `ws://localhost:3001` (WebSockets real-time sync).

---

## 🚀 How to Run & Develop

### Prerequisites
- Node.js ≥ 20
- Yarn 1.x (`npm i -g yarn`)
- Docker & Docker Compose (for database instances)

### Development Run (Dockerized)
Initialize MongoDB, Redis, and hot-reloading clients together:
```bash
docker-compose up --build
```
The application will be accessible at:
- **Frontend Dashboard**: `http://localhost:8080`
- **Backend API**: `http://localhost:3000`

### Local Non-Docker Development
If running services locally:
1. Install dependencies:
   ```bash
   yarn install
   ```
2. Start both services concurrently:
   ```bash
   yarn dev
   ```
3. Build for production:
   ```bash
   yarn build
   ```
