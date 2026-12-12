/**
 * The person's own profile: name, age, city and state, saved to Supabase (profiles).
 * Shown from Profile > the name card, and right after a new account's first sign-in.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { loadMyProfile, saveMyProfile } from '@/services/auth';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { closeSheet, toast } from './overlay';
import { Button, Card, Field, Heading, T } from './ui';

const YEAR = new Date().getFullYear();
// India's DPDP Act needs a parent's consent for anyone under 18, which the app can't collect yet.
const MIN_AGE = 18;

export function ProfileSheet({ first, onDone }: { first?: boolean; onDone?: () => void }) {
  const update = useApp((s) => s.set);
  const [loaded, setLoaded] = useState(false);
  const [name, setNameText] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadMyProfile()
      .then((p) => {
        if (p) {
          setNameText(p.name);
          setAge(p.birthYear ? String(YEAR - p.birthYear) : '');
          setCity(p.city);
          setState(p.state);
          setEmail(p.email);
        }
      })
      .catch(() => null)
      .finally(() => setLoaded(true));
  }, []);

  const save = async () => {
    setError('');
    const n = Number(age);
    if (!name.trim()) return setError('Add your name');
    if (age && (!Number.isInteger(n) || n < MIN_AGE || n > 110)) {
      return setError(n > 0 && n < MIN_AGE ? `Pahun is for people aged ${MIN_AGE} and over.` : 'Enter your age in years');
    }
    setBusy(true);
    try {
      const saved = await saveMyProfile({ name, city, state, birthYear: age ? YEAR - n : null });
      update({ displayName: saved.name });
      closeSheet();
      toast(first ? `Welcome, ${saved.name.split(' ')[0]}` : 'Profile saved');
      onDone?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) return <Card center><ActivityIndicator color={colors.red} /></Card>;
  return (
    <>
      <Heading text={first ? 'Set up your profile' : 'Edit profile'} />
      {first && <T v="subhead" tone="mute">Tell artisans a little about you. You can change this any time in Profile.</T>}
      <Field label="Your name" value={name} onChangeText={setNameText} placeholder="Full name" autoComplete="name" textContentType="name" maxLength={80} />
      <Field label="Age" value={age} onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 3))} placeholder="Years" keyboardType="number-pad" maxLength={3} />
      <Field label="City" value={city} onChangeText={setCity} placeholder="Jaipur" autoComplete="postal-address-locality" textContentType="addressCity" maxLength={80} />
      <Field label="State" value={state} onChangeText={setState} placeholder="Rajasthan" autoComplete="postal-address-region" textContentType="addressState" maxLength={60} />
      {!!email && <T v="footnote" tone="mute">Signed in as {email}</T>}
      {!!error && <T v="subhead" tone="red" accessibilityLiveRegion="polite">{error}</T>}
      <Button title={busy ? 'Saving…' : first ? 'Continue' : 'Save'} onPress={save} disabled={busy} />
    </>
  );
}
