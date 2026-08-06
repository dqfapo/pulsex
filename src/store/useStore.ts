import { create } from 'zustand';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  albumArt: string;
  audioUrl?: string;
  cached?: boolean;
}

export interface LyricLine {
  time: number;
  text: string;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  isAdmin: boolean;
  likedSongs: string[];
  playlists: Playlist[];
}

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

export interface Ticket {
  id: string;
  userId: string;
  username: string;
  subject: string;
  message: string;
  status: 'open' | 'replied' | 'closed';
  createdAt: number;
  reply?: string;
  repliedAt?: number;
}

export interface Broadcast {
  id: string;
  message: string;
  createdAt: number;
  expiresAt: number;
  isActive: boolean;
}

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  showAuthModal: boolean;
  showTermsModal: boolean;
  termsAccepted: boolean;
  authTab: 'signin' | 'signup';

  // Player
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: 'none' | 'one' | 'all';
  showPlayer: boolean;
  playerDrawerTab: 'lyrics' | 'queue' | 'more';
  showPlayerFull: boolean;

  // Lyrics
  lyrics: LyricLine[];
  currentLyricIndex: number;
  lyricsLoading: boolean;

  // Sleep Timer
  sleepTimer: number | null;
  sleepTimerActive: boolean;

  // Navigation
  activeTab: 'home' | 'search' | 'library' | 'profile' | 'admin';

  // Search
  searchQuery: string;
  searchResults: Track[];
  searchLoading: boolean;
  recentSearches: Track[];

  // Admin
  broadcasts: Broadcast[];
  tickets: Ticket[];
  showAdminBroadcastModal: boolean;

  // Language
  language: 'en' | 'ar';
  isRTL: boolean;

  // Toast
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;

  // UI
  dominantColor: string;

  // Actions
  setUser: (user: User | null) => void;
  setShowAuthModal: (show: boolean) => void;
  setShowTermsModal: (show: boolean) => void;
  acceptTerms: () => void;
  setAuthTab: (tab: 'signin' | 'signup') => void;
  signIn: (username: string, password: string) => boolean;
  signUp: (username: string, password: string, email?: string) => boolean;
  signOut: () => void;

  setCurrentTrack: (track: Track) => void;
  setQueue: (queue: Track[]) => void;
  addToQueue: (track: Track) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setShowPlayer: (show: boolean) => void;
  setPlayerDrawerTab: (tab: 'lyrics' | 'queue' | 'more') => void;
  setShowPlayerFull: (show: boolean) => void;

  setLyrics: (lyrics: LyricLine[]) => void;
  setCurrentLyricIndex: (index: number) => void;
  setLyricsLoading: (loading: boolean) => void;

  setSleepTimer: (minutes: number | null) => void;
  toggleSleepTimer: () => void;

  setActiveTab: (tab: 'home' | 'search' | 'library' | 'profile' | 'admin') => void;

  setSearchQuery: (query: string) => void;
  setSearchResults: (results: Track[]) => void;
  setSearchLoading: (loading: boolean) => void;
  addRecentSearch: (track: Track) => void;

  toggleLike: (trackId: string) => void;
  isLiked: (trackId: string) => boolean;

  addBroadcast: (broadcast: Broadcast) => void;
  deleteBroadcast: (id: string) => void;
  addTicket: (ticket: Ticket) => void;
  replyTicket: (id: string, reply: string) => void;
  closeTicket: (id: string) => void;
  setShowAdminBroadcastModal: (show: boolean) => void;

  toggleLanguage: () => void;

  setToast: (toast: { message: string; type: 'success' | 'info' | 'error' } | null) => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;

  setDominantColor: (color: string) => void;
}

const MOCK_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/e/e6/The_Weeknd_-_Blinding_Lights.png',
    cached: false,
  },
  {
    id: '2',
    title: 'Starboy',
    artist: 'The Weeknd',
    album: 'Starboy',
    duration: 230,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/3/3a/Starboy_-_The_Weeknd.png',
    cached: true,
  },
  {
    id: '3',
    title: 'Save Your Tears',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 215,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/e/e6/The_Weeknd_-_Blinding_Lights.png',
    cached: false,
  },
  {
    id: '4',
    title: 'Industry Baby',
    artist: 'Lil Nas X ft. Jack Harlow',
    album: 'Montero',
    duration: 212,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/1/13/Industry_Baby_%28Official_Single_Cover%29_by_Lil_Nas_X_and_Jack_Harlow.png',
    cached: false,
  },
  {
    id: '5',
    title: 'MONTERO',
    artist: 'Lil Nas X',
    album: 'Montero',
    duration: 137,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/1/13/Industry_Baby_%28Official_Single_Cover%29_by_Lil_Nas_X_and_Jack_Harlow.png',
    cached: false,
  },
  {
    id: '6',
    title: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 203,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/8/8d/Dua_Lipa_-_Future_Nostalgia_%28Official_Album_Cover%29.png',
    cached: false,
  },
  {
    id: '7',
    title: 'Don\'t Start Now',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 183,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/8/8d/Dua_Lipa_-_Future_Nostalgia_%28Official_Album_Cover%29.png',
    cached: false,
  },
  {
    id: '8',
    title: 'Stay',
    artist: 'Kid LAROI & Justin Bieber',
    album: 'F*CK LOVE 3',
    duration: 141,
    albumArt: 'https://upload.wikimedia.org/wikipedia/en/9/9f/The_Kid_Laroi_and_Justin_Bieber_-_Stay.png',
    cached: false,
  },
];

const MOCK_LYRICS: LyricLine[] = [
  { time: 0, text: '♪ Instrumental Intro ♪' },
  { time: 8, text: 'I\'ve been tryna call' },
  { time: 12, text: 'I\'ve been on my own for long enough' },
  { time: 16, text: 'Maybe you can show me how to love, maybe' },
  { time: 22, text: 'I\'m going through withdrawals' },
  { time: 26, text: 'You don\'t even have to do too much' },
  { time: 30, text: 'You can turn me on with just a touch, baby' },
  { time: 36, text: 'I look around and' },
  { time: 40, text: 'Sin is all I see' },
  { time: 44, text: 'I know that the devil is a lie' },
  { time: 50, text: 'I\'m running out of time' },
  { time: 54, text: 'You said you\'d be here in a while' },
  { time: 58, text: 'I hope that you can see me smile' },
  { time: 64, text: 'I\'m blinding lights, blinding lights' },
  { time: 70, text: 'I\'ve been running, I\'ve been running' },
  { time: 76, text: 'Through the night, through the night' },
];

const STORED_USERS_KEY = 'pulsex_users';
const STORED_SESSION_KEY = 'pulsex_session';
const STORED_TERMS_KEY = 'pulsex_terms';
const STORED_TICKETS_KEY = 'pulsex_tickets';
const STORED_BROADCASTS_KEY = 'pulsex_broadcasts';

function getStoredUsers(): Record<string, { password: string; email?: string; likedSongs: string[]; playlists: Playlist[] }> {
  try {
    const data = localStorage.getItem(STORED_USERS_KEY);
    return data ? JSON.parse(data) : {};
  } catch { return {}; }
}

function storeUser(username: string, data: { password: string; email?: string; likedSongs: string[]; playlists: Playlist[] }) {
  const users = getStoredUsers();
  users[username] = data;
  localStorage.setItem(STORED_USERS_KEY, JSON.stringify(users));
}

function getStoredSession(): User | null {
  try {
    const data = localStorage.getItem(STORED_SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

function storeSession(user: User | null) {
  if (user) {
    localStorage.setItem(STORED_SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORED_SESSION_KEY);
  }
}

function getTermsAccepted(): boolean {
  return localStorage.getItem(STORED_TERMS_KEY) === 'true';
}

function getStoredTickets(): Ticket[] {
  try {
    const data = localStorage.getItem(STORED_TICKETS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function getStoredBroadcasts(): Broadcast[] {
  try {
    const data = localStorage.getItem(STORED_BROADCASTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export const useStore = create<AppState>((set, get) => ({
  user: getStoredSession(),
  isAuthenticated: !!getStoredSession(),
  showAuthModal: false,
  showTermsModal: !getTermsAccepted(),
  termsAccepted: getTermsAccepted(),
  authTab: 'signin',

  currentTrack: MOCK_TRACKS[0],
  queue: MOCK_TRACKS,
  isPlaying: false,
  progress: 0,
  duration: 200,
  volume: 80,
  isShuffle: false,
  repeatMode: 'none',
  showPlayer: true,
  playerDrawerTab: 'lyrics',
  showPlayerFull: false,

  lyrics: MOCK_LYRICS,
  currentLyricIndex: 0,
  lyricsLoading: false,

  sleepTimer: null,
  sleepTimerActive: false,

  activeTab: 'home',

  searchQuery: '',
  searchResults: [],
  searchLoading: false,
  recentSearches: [],

  broadcasts: getStoredBroadcasts(),
  tickets: getStoredTickets(),
  showAdminBroadcastModal: false,

  language: 'en',
  isRTL: false,

  toast: null,

  dominantColor: '#1a0a2e',

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
    storeSession(user);
  },

  setShowAuthModal: (show) => set({ showAuthModal: show }),
  setShowTermsModal: (show) => set({ showTermsModal: show }),

  acceptTerms: () => {
    localStorage.setItem(STORED_TERMS_KEY, 'true');
    set({ termsAccepted: true, showTermsModal: false });
  },

  setAuthTab: (tab) => set({ authTab: tab }),

  signIn: (username, password) => {
    const ADMIN_USER: User = {
      id: 'admin',
      username: 'hamza',
      isAdmin: true,
      likedSongs: [],
      playlists: [],
    };

    if (username === 'hamza' && password === 'hamza5342k') {
      get().setUser(ADMIN_USER);
      set({ showAuthModal: false });
      get().showToast('Welcome back, Admin! 👑', 'success');
      return true;
    }

    const users = getStoredUsers();
    const userData = users[username];
    if (userData && userData.password === password) {
      const user: User = {
        id: username,
        username,
        email: userData.email,
        isAdmin: false,
        likedSongs: userData.likedSongs || [],
        playlists: userData.playlists || [],
      };
      get().setUser(user);
      set({ showAuthModal: false });
      get().showToast(`Welcome back, ${username}! 🎵`, 'success');
      return true;
    }
    return false;
  },

  signUp: (username, password, email) => {
    if (username === 'hamza') return false;
    const users = getStoredUsers();
    if (users[username]) return false;

    storeUser(username, { password, email, likedSongs: [], playlists: [] });
    const user: User = {
      id: username,
      username,
      email,
      isAdmin: false,
      likedSongs: [],
      playlists: [],
    };
    get().setUser(user);
    set({ showAuthModal: false });
    get().showToast(`Welcome to PulseX, ${username}! 🎵`, 'success');
    return true;
  },

  signOut: () => {
    get().setUser(null);
    set({ isAuthenticated: false, activeTab: 'home' });
    get().showToast('Signed out successfully', 'info');
  },

  setCurrentTrack: (track) => set({ currentTrack: track, lyrics: MOCK_LYRICS, lyricsLoading: false }),
  setQueue: (queue) => set({ queue }),
  addToQueue: (track) => set((s) => ({ queue: [...s.queue, track] })),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setProgress: (progress) => set({ progress }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  toggleShuffle: () => set((s) => ({ isShuffle: !s.isShuffle })),
  cycleRepeat: () => set((s) => ({
    repeatMode: s.repeatMode === 'none' ? 'all' : s.repeatMode === 'all' ? 'one' : 'none'
  })),

  nextTrack: () => {
    const { queue, currentTrack, isShuffle } = get();
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    let nextIdx: number;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (idx + 1) % queue.length;
    }
    get().setCurrentTrack(queue[nextIdx]);
    set({ progress: 0, isPlaying: true });
  },

  prevTrack: () => {
    const { queue, currentTrack, progress } = get();
    if (!currentTrack || queue.length === 0) return;
    if (progress > 5) {
      set({ progress: 0 });
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = (idx - 1 + queue.length) % queue.length;
    get().setCurrentTrack(queue[prevIdx]);
    set({ progress: 0, isPlaying: true });
  },

  setShowPlayer: (show) => set({ showPlayer: show }),
  setPlayerDrawerTab: (tab) => set({ playerDrawerTab: tab }),
  setShowPlayerFull: (show) => set({ showPlayerFull: show }),

  setLyrics: (lyrics) => set({ lyrics }),
  setCurrentLyricIndex: (index) => set({ currentLyricIndex: index }),
  setLyricsLoading: (loading) => set({ lyricsLoading: loading }),

  setSleepTimer: (minutes) => set({ sleepTimer: minutes }),
  toggleSleepTimer: () => set((s) => ({ sleepTimerActive: !s.sleepTimerActive })),

  setActiveTab: (tab) => set({ activeTab: tab }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setSearchLoading: (loading) => set({ searchLoading: loading }),
  addRecentSearch: (track) => set((s) => ({
    recentSearches: [track, ...s.recentSearches.filter((t) => t.id !== track.id)].slice(0, 10)
  })),

  toggleLike: (trackId) => {
    const { user } = get();
    if (!user) {
      set({ showAuthModal: true });
      return;
    }
    const isLiked = user.likedSongs.includes(trackId);
    const likedSongs = isLiked
      ? user.likedSongs.filter((id) => id !== trackId)
      : [...user.likedSongs, trackId];
    const updatedUser = { ...user, likedSongs };
    get().setUser(updatedUser);

    const users = getStoredUsers();
    if (users[user.username]) {
      users[user.username].likedSongs = likedSongs;
      localStorage.setItem(STORED_USERS_KEY, JSON.stringify(users));
    }

    if (!isLiked) {
      get().showToast('Added to Liked Songs 💚', 'success');
    } else {
      get().showToast('Removed from Liked Songs', 'info');
    }
  },

  isLiked: (trackId) => {
    const { user } = get();
    return user?.likedSongs.includes(trackId) ?? false;
  },

  addBroadcast: (broadcast) => {
    const broadcasts = [...get().broadcasts, broadcast];
    set({ broadcasts });
    localStorage.setItem(STORED_BROADCASTS_KEY, JSON.stringify(broadcasts));
  },

  deleteBroadcast: (id) => {
    const broadcasts = get().broadcasts.filter((b) => b.id !== id);
    set({ broadcasts });
    localStorage.setItem(STORED_BROADCASTS_KEY, JSON.stringify(broadcasts));
  },

  addTicket: (ticket) => {
    const tickets = [...get().tickets, ticket];
    set({ tickets });
    localStorage.setItem(STORED_TICKETS_KEY, JSON.stringify(tickets));
  },

  replyTicket: (id, reply) => {
    const tickets = get().tickets.map((t) =>
      t.id === id ? { ...t, reply, status: 'replied' as const, repliedAt: Date.now() } : t
    );
    set({ tickets });
    localStorage.setItem(STORED_TICKETS_KEY, JSON.stringify(tickets));
  },

  closeTicket: (id) => {
    const tickets = get().tickets.map((t) =>
      t.id === id ? { ...t, status: 'closed' as const } : t
    );
    set({ tickets });
    localStorage.setItem(STORED_TICKETS_KEY, JSON.stringify(tickets));
  },

  setShowAdminBroadcastModal: (show) => set({ showAdminBroadcastModal: show }),

  toggleLanguage: () => set((s) => ({
    language: s.language === 'en' ? 'ar' : 'en',
    isRTL: s.language === 'en',
  })),

  setToast: (toast) => set({ toast }),
  showToast: (message, type = 'success') => {
    set({ toast: { message, type } });
    setTimeout(() => set({ toast: null }), 3000);
  },

  setDominantColor: (color) => set({ dominantColor: color }),
}));

export const MOCK_TRACKS_EXPORT = MOCK_TRACKS;
