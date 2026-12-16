/**
 * Offline classes: an artisan teaches in person in a city. The artisan asks for a class, Pahun
 * finds the venue and spreads the word, then patrons book a seat. Seats are limited and booking
 * closes a few days before, so people decide instead of putting it off.
 *
 * Sample content until the server holds classes, and only in the demo build: a real build
 * gets an empty list, so no made-up class reaches real users. Seat counts and prices come from the server in
 * the live app; the phone never decides them.
 */
import { config } from '@/services/config';
import type { ImgKey } from './images';

/** Where an artisan's class request is: asked → venue found → seats open → done. */
export type ClassStage = 'asked' | 'venue' | 'open' | 'done';
export const CLASS_STAGES: ClassStage[] = ['asked', 'venue', 'open', 'done'];

export type OfflineClass = {
  id: string;
  /** Artisan id. */
  by: string;
  title: string;
  city: string;
  venue: string;
  /** Day and time, as shown. */
  when: string;
  hours: string;
  /** Last day to book a seat. */
  closes: string;
  /** Days left to book; 0 = class is over. */
  daysLeft: number;
  seats: number;
  booked: number;
  /** Price per seat in rupees. 0 = free. */
  inr: number;
  img: ImgKey;
  /** What people take home. */
  takeHome: string;
  stage: ClassStage;
};

const ALL_CLASSES: OfflineClass[] = [
  {
    id: 'ananya-delhi', by: 'ananya', title: 'Madhubani for beginners', city: 'Delhi', venue: 'Dilli Haat, INA',
    when: 'Sat 10 Jan', hours: '11 am – 2 pm', closes: 'Thu 8 Jan', daysLeft: 5, seats: 20, booked: 14, inr: 1200,
    img: 'tree', takeHome: 'Your own painted Tree of Life', stage: 'open',
  },
  {
    id: 'rameshwar-mumbai', by: 'rameshwar', title: 'Paint a blue pottery tile', city: 'Mumbai', venue: 'Artisans Centre, Kala Ghoda',
    when: 'Sun 18 Jan', hours: '10 am – 1 pm', closes: 'Fri 16 Jan', daysLeft: 12, seats: 15, booked: 6, inr: 0,
    img: 'rameshwar_pottery', takeHome: 'A fired tile you painted', stage: 'open',
  },
  {
    id: 'rameshwar-pune', by: 'rameshwar', title: 'Blue pottery for families', city: 'Pune', venue: 'Community hall, Koregaon Park',
    when: 'Sun 7 Dec', hours: '4 – 6 pm', closes: 'Fri 5 Dec', daysLeft: 0, seats: 25, booked: 25, inr: 0,
    img: 'c_blue', takeHome: 'A small bowl you painted', stage: 'done',
  },
];

export const CLASSES: OfflineClass[] = config.demoMode ? ALL_CLASSES : [];
export const classById = (id: string) => CLASSES.find((c) => c.id === id);
export const classesBy = (artisanId: string) => CLASSES.filter((c) => c.by === artisanId);

/** Cities where Pahun can arrange a venue today. */
export const CLASS_CITIES = ['Delhi', 'Mumbai', 'Bengaluru', 'Pune', 'Jaipur', 'Kolkata'];

/** "6 of 20 seats left", or calmer wording when plenty are left. */
export function seatsLine(c: Pick<OfflineClass, 'seats' | 'booked'>, mine = 0) {
  const left = Math.max(c.seats - c.booked - mine, 0);
  if (left === 0) return 'All seats booked';
  if (left <= Math.ceil(c.seats / 3)) return `Only ${left} of ${c.seats} seats left`;
  return `${left} of ${c.seats} seats left`;
}
