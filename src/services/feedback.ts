/**
 * In-app feedback. It goes to the admin inbox through the `collect` function (as a "contact"
 * message, like the website's forms), which removes emails and phone numbers from logs and has
 * its own limits on the server. The phone also limits itself: one message a minute and five a
 * day, so a stuck button or a loop can't flood the inbox.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { NetworkError } from './api';
import { config } from './config';
import { accessToken } from './supabase';

const KEY = 'pahun.feedback.sent';
export const FEEDBACK_LIMIT = { perDay: 5, gapMs: 60_000, minChars: 5, maxChars: 2000 } as const;

export type FeedbackProblem = 'short' | 'wait' | 'limit' | 'failed';
export class FeedbackError extends Error {
  constructor(public problem: FeedbackProblem) {
    super(problem);
  }
}

async function sentTimes() {
  try {
    const list = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as number[];
    return list.filter((t) => Date.now() - t < 86_400_000);
  } catch {
    return [];
  }
}

export async function sendFeedback(message: string, from?: { role?: string; name?: string }) {
  const text = message.trim().slice(0, FEEDBACK_LIMIT.maxChars);
  if (text.length < FEEDBACK_LIMIT.minChars) throw new FeedbackError('short');
  const times = await sentTimes();
  if (times.length >= FEEDBACK_LIMIT.perDay) throw new FeedbackError('limit');
  if (times.length && Date.now() - Math.max(...times) < FEEDBACK_LIMIT.gapMs) throw new FeedbackError('wait');

  if (!config.demoMode && config.supabaseUrl) {
    const token = (await accessToken()) ?? config.supabaseAnonKey;
    let res: Response;
    try {
      res = await fetch(`${config.supabaseUrl}/functions/v1/collect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: config.supabaseAnonKey, Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          kind: 'contact',
          topic: 'App feedback',
          name: from?.name?.slice(0, 100),
          message: text,
          role: from?.role,
          platform: Platform.OS,
          version: config.appVersion,
        }),
      });
    } catch {
      throw new NetworkError();
    }
    if (res.status === 429) throw new FeedbackError('limit');
    if (!res.ok) throw new FeedbackError('failed');
  }
  await AsyncStorage.setItem(KEY, JSON.stringify([...times, Date.now()])).catch(() => null);
}
