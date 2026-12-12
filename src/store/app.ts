import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Cause } from '@/data/crafts';
import type { LangCode } from '@/i18n';
import type { Currency } from '@/lib/money';
import { SAMPLE_ARTISAN_ORDERS, type ArtisanOrder } from '@/data/sample';
import { config } from '@/services/config';

export type Role = 'patron' | 'artisan';
export type ToggleKey = 'ig' | 'wa' | 'x' | 'fb' | 'notif' | 'impact' | 'wall' | 'fsee' | 'clean';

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
  follows: Record<string, boolean>;
  /** Recorded lessons this person has opened with a contribution. */
  unlocked: Record<string, boolean>;
  cart: string[];
  gift: { productId: string; recipient: string; message: string } | null;
  patronOrders: PatronOrder[];
  artisanOrders: ArtisanOrder[];
  reserved: Record<string, boolean>;
  reminders: Record<string, boolean>;
  subscribed: boolean;
  thanksSent: number;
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
  unlock: (lessonId: string) => void;
  addToCart: (id: string) => void;
  removeFromCart: (i: number) => void;
  clearCart: () => void;
  setGift: (g: AppState['gift']) => void;
  addPatronOrder: (o: PatronOrder) => void;
  setPatronOrderStage: (id: string, stage: number, awb?: string) => void;
  setArtisanOrderStage: (id: string, stage: 0 | 1 | 2) => void;
  flip: (k: 'reserved' | 'reminders', key: string) => boolean;
  set: (p: Partial<AppState>) => void;
};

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
      toggles: { ig: true, wa: true, x: true, fb: false, notif: true, impact: true, wall: true, fsee: true, clean: true },
      follows: { ananya: true, rameshwar: true },
      unlocked: {},
      cart: [],
      gift: null,
      patronOrders: [{ id: 'PH-2041', items: ['tree'], gift: false, stage: 2, awb: 'IN829104', createdAt: Date.parse('2026-12-01') }],
      artisanOrders: SAMPLE_ARTISAN_ORDERS,
      reserved: {},
      reminders: {},
      subscribed: false,
      thanksSent: 0,
      sentUpdates: [{ id: 's1', text: 'New Radha Krishna canvas is ready', at: Date.parse('2026-12-02'), reached: 1840 }],
      supportPrefs: { causes: ['women'], state: 'Bihar' },
      connections: { 'Rohit Verma': true },
      asks: [{ id: 'a1', kind: 'visit', with: 'ananya', text: 'Could I visit Ranti in February and watch you paint?', when: 'Feb 2027', stay: true, status: 'accepted', at: Date.parse('2026-12-03') }],
      inbox: [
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
      toggle: (k) => set((s) => ({ toggles: { ...s.toggles, [k]: !s.toggles[k] } })),
      toggleFollow: (id) => set((s) => ({ follows: { ...s.follows, [id]: !s.follows[id] } })),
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
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    },
  ),
);
