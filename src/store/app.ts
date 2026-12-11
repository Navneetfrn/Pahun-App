import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LangCode } from '@/i18n';
import type { Currency } from '@/lib/money';
import { SAMPLE_ARTISAN_ORDERS, type ArtisanOrder } from '@/data/sample';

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

export type PatronOrder = { id: string; items: string[]; gift: boolean; stage: number; awb?: string; createdAt: number };

type AppState = {
  hydrated: boolean;
  signedIn: boolean;
  role: Role;
  displayName: string;
  artisanLang: LangCode;
  currency: Currency;
  toggles: Record<ToggleKey, boolean>;
  follows: Record<string, boolean>;
  cart: string[];
  gift: { productId: string; recipient: string; message: string } | null;
  patronOrders: PatronOrder[];
  artisanOrders: ArtisanOrder[];
  reserved: Record<string, boolean>;
  reminders: Record<string, boolean>;
  subscribed: boolean;
  thanksSent: number;
  sentUpdates: { id: string; text: string; at: number; reached: number }[];
  addSentUpdate: (u: { id: string; text: string; at: number; reached: number }) => void;

  signIn: (role: Role, name?: string) => void;
  signOut: () => void;
  switchRole: () => void;
  setLang: (l: LangCode) => void;
  setCurrency: (c: Currency) => void;
  toggle: (k: ToggleKey) => void;
  toggleFollow: (id: string) => void;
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
      artisanLang: 'en',
      currency: 'USD',
      toggles: { ig: true, wa: true, x: true, fb: false, notif: true, impact: true, wall: true, fsee: true, clean: true },
      follows: { ananya: true, rameshwar: true },
      cart: [],
      gift: null,
      patronOrders: [{ id: 'PH-2041', items: ['tree'], gift: false, stage: 2, awb: 'IN829104', createdAt: Date.parse('2026-12-01') }],
      artisanOrders: SAMPLE_ARTISAN_ORDERS,
      reserved: {},
      reminders: {},
      subscribed: false,
      thanksSent: 0,
      sentUpdates: [{ id: 's1', text: 'New Radha Krishna canvas is ready', at: Date.parse('2026-12-02'), reached: 1840 }],
      addSentUpdate: (u) => set((s) => ({ sentUpdates: [u, ...s.sentUpdates] })),

      signIn: (role, name) => set({ signedIn: true, role, displayName: name ?? (role === 'patron' ? 'Maya Sharma' : 'Ananya Devi') }),
      signOut: () => set({ signedIn: false, cart: [] }),
      switchRole: () => {
        const role = get().role === 'patron' ? 'artisan' : 'patron';
        set({ role, displayName: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' });
      },
      setLang: (artisanLang) => set({ artisanLang }),
      setCurrency: (currency) => set({ currency }),
      toggle: (k) => set((s) => ({ toggles: { ...s.toggles, [k]: !s.toggles[k] } })),
      toggleFollow: (id) => set((s) => ({ follows: { ...s.follows, [id]: !s.follows[id] } })),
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
      name: 'pahun-app',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, ...rest }) => rest,
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    },
  ),
);
