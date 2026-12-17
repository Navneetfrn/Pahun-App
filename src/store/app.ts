import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Cause } from '@/data/crafts';
import type { LangCode } from '@/i18n';
import type { Currency } from '@/lib/money';
import { SAMPLE_ARTISAN_ORDERS, type ArtisanOrder } from '@/data/sample';
import { CLASSES, type OfflineClass } from '@/data/classes';
import { config } from '@/services/config';

export type Role = 'patron' | 'artisan';
export type ToggleKey = 'ig' | 'wa' | 'x' | 'fb' | 'notif' | 'impact' | 'wall' | 'fsee' | 'clean' | 'lock' | 'errs';

/** Patron-side order lifecycle, matching Razorpay Route escrow + Shiprocket tracking. */
export const ORDER_STEPS = [
  'You paid · Pahun is holding the payment',
  'Artisan is making or packing your piece',
  'Shipped with tracking',
  'You confirm delivery',
  'Payment released to the artisan',
] as const;

/** What a patron can ask an artisan for, besides a plain message. */
export type AskKind = 'message' | 'call' | 'meet' | 'visit';
export type Ask = {
  id: string;
  kind: AskKind;
  /** Artisan id on the patron side; patron name on the artisan side. */
  with: string;
  text: string;
  when?: string;
  stay?: boolean;
  status: 'sent' | 'accepted' | 'declined' | 'new';
  at: number;
};

export type PatronOrder = { id: string; items: string[]; gift: boolean; stage: number; awb?: string; createdAt: number };

type AppState = {
  hydrated: boolean;
  signedIn: boolean;
  role: Role;
  displayName: string;
  /** The signed-in person's profile photo address ('' = none, show initials). */
  photoUrl: string;
  artisanLang: LangCode;
  currency: Currency;
  toggles: Record<ToggleKey, boolean>;
  /** Extra social accounts added from the full list (Profile > Social accounts). */
  moreSocials: string[];
  /** Artisan: their own page or @handle on each platform (Profile > Social accounts), so the link opens. */
  socialLinks: Record<string, string>;
  /** How many times Learn has been opened: each visit starts the videos one further along. */
  learnVisits: number;
  /** The scam warning on the home screen was closed (board 430). */
  scamSeen: boolean;
  /** Patron: the platforms shown as share buttons (Profile > My sharing platforms), in order. */
  sharePlatforms: string[];
  follows: Record<string, boolean>;
  /** Where to go once signed in, e.g. the artisan page of a stall sticker scanned before sign-in. */
  afterSignIn: { href: string; label: string } | null;
  /** Recorded lessons this person has opened with a contribution. */
  unlocked: Record<string, boolean>;
  cart: string[];
  gift: { productId: string; recipient: string; message: string } | null;
  patronOrders: PatronOrder[];
  artisanOrders: ArtisanOrder[];
  reserved: Record<string, boolean>;
  /** Patron: seats booked per offline class. */
  seats: Record<string, number>;
  /** Patron: classes they attended and then chose to support the artisan after. */
  becamePatron: Record<string, boolean>;
  /** Artisan: offline classes they asked Pahun to organise, newest first. */
  myClasses: OfflineClass[];
  bookSeats: (classId: string, n: number) => void;
  addMyClass: (c: OfflineClass) => void;
  reminders: Record<string, boolean>;
  subscribed: boolean;
  thanksSent: number;
  /** Artisan: the half-written upload, kept so nothing is lost if they leave the screen. */
  uploadDraft: { title: string; story: string; price: string; mode: number };
  sentUpdates: { id: string; text: string; at: number; reached: number }[];
  /** Patron: reasons they support (causes and home state), used to suggest artisans. */
  supportPrefs: { causes: Cause[]; state?: string };
  /** People connected in My Network: patron names (patron side) or artisan ids (artisan side). */
  connections: Record<string, boolean>;
  /** Patron's messages and requests to artisans. */
  asks: Ask[];
  /** Artisan's incoming requests from patrons. */
  inbox: Ask[];
  addAsk: (a: Ask) => void;
  answer: (id: string, status: 'accepted' | 'declined') => void;
  toggleConnection: (key: string) => void;
  setSupportPrefs: (p: AppState['supportPrefs']) => void;
  addSentUpdate: (u: { id: string; text: string; at: number; reached: number }) => void;

  signIn: (role: Role, name?: string) => void;
  signOut: () => void;
  switchRole: () => void;
  setLang: (l: LangCode) => void;
  setCurrency: (c: Currency) => void;
  toggle: (k: ToggleKey) => void;
  toggleFollow: (id: string) => void;
  setAfterSignIn: (next: { href: string; label: string } | null) => void;
  unlock: (lessonId: string) => void;
  addToCart: (id: string) => void;
  removeFromCart: (i: number) => void;
  clearCart: () => void;
  setGift: (g: AppState['gift']) => void;
  addPatronOrder: (o: PatronOrder) => void;
  setPatronOrderStage: (id: string, stage: number, awb?: string) => void;
  setArtisanOrderStage: (id: string, stage: 0 | 1 | 2) => void;
  flip: (k: 'reserved' | 'reminders' | 'becamePatron', key: string) => boolean;
  set: (p: Partial<AppState>) => void;
};

/** Sample follows, orders and messages belong to the demo; a real account starts empty. */
const demo = config.demoMode;
const SEED_IDS = new Set(['PH-2041', 'PH-2038', 'PH-2031', 's1', 'a1', 'i1', 'i2', 'i3']);

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      signedIn: false,
      role: 'patron',
      displayName: '',
      photoUrl: '',
      artisanLang: 'en',
      currency: 'USD',
      toggles: { ig: true, wa: true, x: true, fb: false, notif: true, impact: true, wall: true, fsee: true, clean: true, lock: true, errs: true },
      moreSocials: [],
      socialLinks: {},
      learnVisits: 0,
      scamSeen: false,
      sharePlatforms: ['whatsapp', 'instagram'],
      follows: (demo ? { ananya: true, rameshwar: true } : {}) as Record<string, boolean>,
      afterSignIn: null,
      unlocked: {},
      cart: [],
      gift: null,
      patronOrders: demo ? [{ id: 'PH-2041', items: ['tree'], gift: false, stage: 2, awb: 'IN829104', createdAt: Date.parse('2026-12-01') }] : [],
      artisanOrders: demo ? SAMPLE_ARTISAN_ORDERS : [],
      reserved: {},
      seats: (demo ? { 'rameshwar-pune': 1 } : {}) as Record<string, number>,
      becamePatron: {},
      myClasses: demo ? CLASSES.filter((c) => c.by === 'ananya') : [],
      bookSeats: (classId, n) => set((s) => {
        const { [classId]: _old, ...rest } = s.seats;
        return { seats: n > 0 ? { ...rest, [classId]: n } : rest };
      }),
      addMyClass: (c) => set((s) => ({ myClasses: [c, ...s.myClasses] })),
      reminders: {},
      subscribed: false,
      thanksSent: 0,
      uploadDraft: { title: '', story: '', price: '', mode: 0 },
      sentUpdates: demo ? [{ id: 's1', text: 'New Radha Krishna canvas is ready', at: Date.parse('2026-12-02'), reached: 1840 }] : [],
      supportPrefs: demo ? { causes: ['women'], state: 'Bihar' } : { causes: [] },
      connections: (demo ? { 'Rohit Verma': true } : {}) as Record<string, boolean>,
      asks: !demo ? [] : [{ id: 'a1', kind: 'visit', with: 'ananya', text: 'Could I visit Ranti in February and watch you paint?', when: 'Feb 2027', stay: true, status: 'accepted', at: Date.parse('2026-12-03') }],
      inbox: !demo ? [] : [
        { id: 'i1', kind: 'visit', with: 'Maya Sharma', text: 'I would love to visit and learn the Tree of Life.', when: '14–15 Feb', stay: true, status: 'new', at: Date.parse('2026-12-09') },
        { id: 'i2', kind: 'call', with: 'Rohit Verma', text: 'Video call about a large commission?', when: 'Sat, 11 am', status: 'new', at: Date.parse('2026-12-10') },
        { id: 'i3', kind: 'meet', with: 'Dr. Priya Sen', text: 'See you at your Dilli Haat stall?', when: '18 Dec', status: 'accepted', at: Date.parse('2026-12-05') },
      ],
      addAsk: (a) => set((s) => ({ asks: [a, ...s.asks] })),
      answer: (id, status) => set((s) => ({ inbox: s.inbox.map((a) => (a.id === id ? { ...a, status } : a)) })),
      toggleConnection: (key) => set((s) => ({ connections: { ...s.connections, [key]: !s.connections[key] } })),
      setSupportPrefs: (supportPrefs) => set({ supportPrefs }),
      addSentUpdate: (u) => set((s) => ({ sentUpdates: [u, ...s.sentUpdates] })),

      signIn: (role, name) => set({ signedIn: true, role, displayName: name ?? (config.demoMode ? (role === 'patron' ? 'Maya Sharma' : 'Ananya Devi') : '') }),
      signOut: () => set({ signedIn: false, cart: [], photoUrl: '', displayName: config.demoMode ? get().displayName : '' }),
      switchRole: () => {
        const role = get().role === 'patron' ? 'artisan' : 'patron';
        // Sample names belong to the demo only; the live app keeps the person's own name.
        set(config.demoMode ? { role, displayName: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' } : { role });
      },
      setLang: (artisanLang) => set({ artisanLang }),
      setCurrency: (currency) => set({ currency }),
      // 'lock' and 'errs' were added later: older saved settings don't have them, and they count as on.
      toggle: (k) => set((s) => ({ toggles: { ...s.toggles, [k]: !(s.toggles[k] ?? (k === 'lock' || k === 'errs')) } })),
      toggleFollow: (id) => set((s) => ({ follows: { ...s.follows, [id]: !s.follows[id] } })),
      setAfterSignIn: (afterSignIn) => set({ afterSignIn }),
      unlock: (lessonId) => set((s) => ({ unlocked: { ...s.unlocked, [lessonId]: true } })),
      addToCart: (id) => set((s) => ({ cart: [...s.cart, id] })),
      removeFromCart: (i) => set((s) => ({ cart: s.cart.filter((_, j) => j !== i) })),
      clearCart: () => set({ cart: [], gift: null }),
      setGift: (gift) => set({ gift }),
      addPatronOrder: (o) => set((s) => ({ patronOrders: [o, ...s.patronOrders] })),
      setPatronOrderStage: (id, stage, awb) =>
        set((s) => ({ patronOrders: s.patronOrders.map((o) => (o.id === id ? { ...o, stage, awb: awb ?? o.awb } : o)) })),
      setArtisanOrderStage: (id, stage) => set((s) => ({ artisanOrders: s.artisanOrders.map((o) => (o.id === id ? { ...o, stage } : o)) })),
      flip: (k, key) => {
        const v = !get()[k][key];
        set((s) => ({ [k]: { ...s[k], [key]: v } }) as Partial<AppState>);
        return v;
      },
      set: (p) => set(p),
    }),
    {
      // Live and demo builds share a browser on pahun.in; keep their saved state apart.
      name: config.demoMode ? 'pahun-app' : 'pahun-live',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, ...rest }) => rest,
      // v1: live accounts saved before this carried the demo's sample follows, orders and messages. Drop them.
      version: 1,
      migrate: (old, v) => {
        const s = old as Partial<AppState>;
        if (demo || v >= 1) return s as AppState;
        const keep = <X extends { id: string }>(xs?: X[]) => (xs ?? []).filter((x) => !SEED_IDS.has(x.id));
        const sampleFollows = JSON.stringify(s.follows) === JSON.stringify({ ananya: true, rameshwar: true });
        const { 'Rohit Verma': _sample, ...connections } = s.connections ?? {};
        return {
          ...s,
          follows: sampleFollows ? {} : s.follows ?? {},
          patronOrders: keep(s.patronOrders),
          artisanOrders: keep(s.artisanOrders),
          sentUpdates: keep(s.sentUpdates),
          asks: keep(s.asks),
          inbox: keep(s.inbox),
          connections,
        } as AppState;
      },
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    },
  ),
);
