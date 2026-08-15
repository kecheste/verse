import type {
  Album,
  AppNotification,
  AudioIdea,
  Comment,
  Song,
  SongVersion,
  SplitSheet,
  Task,
  User,
  Workspace,
} from "@/shared/types/domain";

const now = Date.UTC(2026, 6, 30, 12, 0, 0);
const day = 86_400_000;
const iso = (daysAgo: number, hours = 0): string =>
  new Date(now - daysAgo * day - hours * 3_600_000).toISOString();

export interface MockDatabase {
  users: User[];
  workspaces: Workspace[];
  albums: Album[];
  songs: Song[];
  versions: SongVersion[];
  audioIdeas: AudioIdea[];
  comments: Comment[];
  tasks: Task[];
  splitSheets: SplitSheet[];
  notifications: AppNotification[];
}

const users: User[] = [
  {
    id: "u_1",
    firstName: "Ada",
    lastName: "Winters",
    email: "ada@verse.studio",
    handle: "adawinters",
    avatarColor: "1",
    role: "owner",
  },
  {
    id: "u_2",
    firstName: "Milo",
    lastName: "Farrow",
    email: "milo@verse.studio",
    handle: "milofarrow",
    avatarColor: "2",
    role: "admin",
  },
  {
    id: "u_3",
    firstName: "Junie",
    lastName: "Kaur",
    email: "junie@verse.studio",
    handle: "juniekaur",
    avatarColor: "3",
    role: "writer",
  },
  {
    id: "u_4",
    firstName: "Theo",
    lastName: "Lindqvist",
    email: "theo@verse.studio",
    handle: "theolind",
    avatarColor: "4",
    role: "writer",
  },
  {
    id: "u_5",
    firstName: "Rosa",
    lastName: "Bell",
    email: "rosa@verse.studio",
    handle: "rosabell",
    avatarColor: "5",
    role: "viewer",
  },
];

const workspaces: Workspace[] = [
  {
    id: "w_1",
    name: "Nightjar Records",
    slug: "nightjar",
    description: "Indie folk collective working on the second full-length record.",
    accentIndex: 1,
    memberIds: ["u_1", "u_2", "u_3", "u_5"],
    songCount: 4,
    albumCount: 2,
    createdAt: iso(320),
    updatedAt: iso(1, 3),
  },
  {
    id: "w_2",
    name: "Solar Static",
    slug: "solar-static",
    description: "Synth-pop side project. Fast demos, loud choruses.",
    accentIndex: 2,
    memberIds: ["u_1", "u_4"],
    songCount: 2,
    albumCount: 1,
    createdAt: iso(140),
    updatedAt: iso(4),
  },
  {
    id: "w_3",
    name: "Room 12 Sessions",
    slug: "room-12",
    description: "Weekly co-writing room. Everything starts as a voice memo.",
    accentIndex: 3,
    memberIds: ["u_1", "u_2", "u_3", "u_4", "u_5"],
    songCount: 2,
    albumCount: 1,
    createdAt: iso(58),
    updatedAt: iso(0, 6),
  },
];

const albums: Album[] = [
  {
    id: "a_1",
    workspaceId: "w_1",
    title: "Low Country",
    releaseDate: iso(-120),
    status: "in-progress",
    songIds: ["s_1", "s_2"],
    createdAt: iso(210),
    updatedAt: iso(2),
  },
  {
    id: "a_2",
    workspaceId: "w_1",
    title: "Field Recordings",
    releaseDate: iso(400),
    status: "released",
    songIds: ["s_3"],
    createdAt: iso(400),
    updatedAt: iso(90),
  },
  {
    id: "a_3",
    workspaceId: "w_2",
    title: "Neon Arithmetic",
    releaseDate: null,
    status: "draft",
    songIds: ["s_5"],
    createdAt: iso(120),
    updatedAt: iso(6),
  },
  {
    id: "a_4",
    workspaceId: "w_3",
    title: "Tuesday Tapes",
    releaseDate: null,
    status: "draft",
    songIds: ["s_7"],
    createdAt: iso(50),
    updatedAt: iso(1),
  },
];

const lyricSample = (title: string): string =>
  [
    "[Verse 1]",
    `We left the porch light on for ${title.toLowerCase()},`,
    "counting the miles in half-remembered names.",
    "",
    "[Chorus]",
    "Say it slow, say it true,",
    "there's a version of this where we both come through.",
    "",
    "[Verse 2]",
    "Morning came in like a borrowed coat,",
    "too big in the shoulders, warm all the same.",
  ].join("\n");

const songs: Song[] = [
  {
    id: "s_1",
    workspaceId: "w_1",
    albumId: "a_1",
    title: "Harbour Lights",
    status: "COMPLETED",
    musicalKey: "D major",
    bpm: 92,
    tags: ["folk", "duet"],
    collaboratorIds: ["u_1", "u_2", "u_3"],
    lyrics: lyricSample("Harbour Lights"),
    createdAt: iso(88),
    updatedAt: iso(0, 4),
  },
  {
    id: "s_2",
    workspaceId: "w_1",
    albumId: "a_1",
    title: "Paper Anchors",
    status: "IN_PROGRESS",
    musicalKey: "A minor",
    bpm: 78,
    tags: ["ballad"],
    collaboratorIds: ["u_1", "u_3"],
    lyrics: lyricSample("Paper Anchors"),
    createdAt: iso(64),
    updatedAt: iso(2),
  },
  {
    id: "s_3",
    workspaceId: "w_1",
    albumId: "a_2",
    title: "Cedar & Smoke",
    status: "RELEASED",
    musicalKey: "G major",
    bpm: 104,
    tags: ["americana"],
    collaboratorIds: ["u_1", "u_2"],
    lyrics: lyricSample("Cedar & Smoke"),
    createdAt: iso(390),
    updatedAt: iso(95),
  },
  {
    id: "s_4",
    workspaceId: "w_1",
    albumId: null,
    title: "Untitled (Kitchen Demo)",
    status: "DRAFT",
    musicalKey: "E minor",
    bpm: 68,
    tags: ["voice-memo"],
    collaboratorIds: ["u_1"],
    lyrics: "[Idea]\nHummed melody over the fridge hum. Chorus wants a hard consonant.",
    createdAt: iso(9),
    updatedAt: iso(1, 2),
  },
  {
    id: "s_5",
    workspaceId: "w_2",
    albumId: "a_3",
    title: "Half-Life Disco",
    status: "IN_PROGRESS",
    musicalKey: "F# minor",
    bpm: 122,
    tags: ["synth", "club"],
    collaboratorIds: ["u_1", "u_4"],
    lyrics: lyricSample("Half-Life Disco"),
    createdAt: iso(110),
    updatedAt: iso(5),
  },
  {
    id: "s_6",
    workspaceId: "w_2",
    albumId: null,
    title: "Static Bloom",
    status: "DRAFT",
    musicalKey: "C major",
    bpm: 128,
    tags: ["synth"],
    collaboratorIds: ["u_4"],
    lyrics: "[Idea]\nArpeggio in sixteenths, chorus drops to half time.",
    createdAt: iso(21),
    updatedAt: iso(6),
  },
  {
    id: "s_7",
    workspaceId: "w_3",
    albumId: "a_4",
    title: "Tuesday, Again",
    status: "COMPLETED",
    musicalKey: "B♭ major",
    bpm: 88,
    tags: ["co-write"],
    collaboratorIds: ["u_1", "u_2", "u_4", "u_5"],
    lyrics: lyricSample("Tuesday, Again"),
    createdAt: iso(40),
    updatedAt: iso(0, 8),
  },
  {
    id: "s_8",
    workspaceId: "w_3",
    albumId: null,
    title: "Long Way Around",
    status: "IN_PROGRESS",
    musicalKey: "D minor",
    bpm: 96,
    tags: ["co-write", "bridge-needed"],
    collaboratorIds: ["u_2", "u_3"],
    lyrics: lyricSample("Long Way Around"),
    createdAt: iso(30),
    updatedAt: iso(3),
  },
];

const versions: SongVersion[] = [
  {
    id: "v_1",
    songId: "s_1",
    label: "v3 — bridge rewrite",
    authorId: "u_2",
    createdAt: iso(0, 4),
    summary: "Replaced the bridge with a call-and-response between both vocals.",
    lyrics: lyricSample("Harbour Lights"),
  },
  {
    id: "v_2",
    songId: "s_1",
    label: "v2 — tightened chorus",
    authorId: "u_1",
    createdAt: iso(6),
    summary: "Cut two lines from the chorus, moved the hook earlier.",
    lyrics: lyricSample("Harbour Lights"),
  },
  {
    id: "v_3",
    songId: "s_1",
    label: "v1 — first pass",
    authorId: "u_1",
    createdAt: iso(88),
    summary: "Initial draft written on the ferry.",
    lyrics: lyricSample("Harbour Lights"),
  },
  {
    id: "v_4",
    songId: "s_2",
    label: "v2 — second verse",
    authorId: "u_3",
    createdAt: iso(2),
    summary: "Added a second verse and trimmed the intro.",
    lyrics: lyricSample("Paper Anchors"),
  },
  {
    id: "v_5",
    songId: "s_7",
    label: "v4 — room edit",
    authorId: "u_4",
    createdAt: iso(0, 8),
    summary: "Live edits from the Tuesday session.",
    lyrics: lyricSample("Tuesday, Again"),
  },
];

const audioIdeas: AudioIdea[] = [
  {
    id: "au_1",
    songId: "s_1",
    title: "Ferry hum melody",
    authorId: "u_1",
    durationSeconds: 47,
    createdAt: iso(80),
  },
  {
    id: "au_2",
    songId: "s_1",
    title: "Chorus harmony stack",
    authorId: "u_2",
    durationSeconds: 122,
    createdAt: iso(3),
  },
  {
    id: "au_3",
    songId: "s_2",
    title: "Piano sketch",
    authorId: "u_3",
    durationSeconds: 96,
    createdAt: iso(12),
  },
  {
    id: "au_4",
    songId: "s_7",
    title: "Room mic, full take",
    authorId: "u_4",
    durationSeconds: 214,
    createdAt: iso(1),
  },
];

const comments: Comment[] = [
  {
    id: "c_1",
    songId: "s_1",
    authorId: "u_3",
    body: "The second line of the chorus lands better if we drop 'slow'. Try it once?",
    createdAt: iso(0, 5),
    resolved: false,
  },
  {
    id: "c_2",
    songId: "s_1",
    authorId: "u_2",
    body: "Bridge rewrite is in v3. I kept the original as a fallback.",
    createdAt: iso(0, 4),
    resolved: false,
  },
  {
    id: "c_3",
    songId: "s_1",
    authorId: "u_1",
    body: "Agreed on the key change — moving to D major for the last chorus.",
    createdAt: iso(2),
    resolved: true,
  },
  {
    id: "c_4",
    songId: "s_2",
    authorId: "u_1",
    body: "Verse two needs a concrete image. Something domestic.",
    createdAt: iso(2, 2),
    resolved: false,
  },
  {
    id: "c_5",
    songId: "s_7",
    authorId: "u_5",
    body: "Loving this. The pre-chorus could breathe for one more bar.",
    createdAt: iso(0, 7),
    resolved: false,
  },
];

const tasks: Task[] = [
  {
    id: "t_1",
    songId: "s_1",
    workspaceId: "w_1",
    title: "Record scratch vocal for the new bridge",
    assigneeId: "u_2",
    done: false,
    dueDate: iso(-3),
  },
  {
    id: "t_2",
    songId: "s_1",
    workspaceId: "w_1",
    title: "Finalise split sheet",
    assigneeId: "u_1",
    done: false,
    dueDate: iso(-7),
  },
  {
    id: "t_3",
    songId: "s_2",
    workspaceId: "w_1",
    title: "Write verse two",
    assigneeId: "u_3",
    done: false,
    dueDate: null,
  },
  {
    id: "t_4",
    songId: "s_7",
    workspaceId: "w_3",
    title: "Book the Tuesday room for mixing",
    assigneeId: "u_4",
    done: true,
    dueDate: iso(2),
  },
];

const splitSheets: SplitSheet[] = [
  {
    songId: "s_1",
    finalized: false,
    entries: [
      { userId: "u_1", contribution: "Lyrics, melody", percentage: 45 },
      { userId: "u_2", contribution: "Arrangement", percentage: 35 },
      { userId: "u_3", contribution: "Lyrics", percentage: 20 },
    ],
  },
  {
    songId: "s_7",
    finalized: true,
    entries: [
      { userId: "u_1", contribution: "Melody", percentage: 30 },
      { userId: "u_2", contribution: "Lyrics", percentage: 30 },
      { userId: "u_4", contribution: "Production", percentage: 25 },
      { userId: "u_5", contribution: "Topline", percentage: 15 },
    ],
  },
];

const notifications: AppNotification[] = [
  {
    id: "n_1",
    kind: "comment",
    title: "Junie Kaur commented on Harbour Lights",
    body: "The second line of the chorus lands better if we drop 'slow'.",
    createdAt: iso(0, 5),
    read: false,
    href: "/app/workspaces/w_1/songs/s_1",
  },
  {
    id: "n_2",
    kind: "version",
    title: "Milo Farrow saved v3 of Harbour Lights",
    body: "Bridge rewrite with call-and-response vocals.",
    createdAt: iso(0, 4),
    read: false,
    href: "/app/workspaces/w_1/songs/s_1",
  },
  {
    id: "n_3",
    kind: "task",
    title: "Task due soon: finalise split sheet",
    body: "Harbour Lights — assigned to you.",
    createdAt: iso(1),
    read: false,
    href: "/app/workspaces/w_1/songs/s_1",
  },
  {
    id: "n_4",
    kind: "invite",
    title: "Theo Lindqvist joined Room 12 Sessions",
    body: "Invited by you two days ago.",
    createdAt: iso(2),
    read: true,
    href: "/app/workspaces/w_3",
  },
  {
    id: "n_5",
    kind: "mention",
    title: "Rosa Bell mentioned you in Tuesday, Again",
    body: "The pre-chorus could breathe for one more bar.",
    createdAt: iso(0, 7),
    read: true,
    href: "/app/workspaces/w_3/songs/s_7",
  },
];

/** Single mutable in-memory database backing the mock API. */
export const db: MockDatabase = {
  users,
  workspaces,
  albums,
  songs,
  versions,
  audioIdeas,
  comments,
  tasks,
  splitSheets,
  notifications,
};

export const currentUserId = "u_1";

export const createId = (prefix: string): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
