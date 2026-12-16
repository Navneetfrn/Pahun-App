/**
 * The person's own profile: name, age, city and state, saved to Supabase (profiles).
 * Shown from Profile > the name card, and right after a new account's first sign-in.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { loadMyProfile, removeMyPhoto, saveMyPhoto, saveMyProfile } from '@/services/auth';
import { useApp } from '@/store/app';
import { colors, space } from '@/theme';
import { MyAvatar } from './MyAvatar';
import { closeSheet, toast } from './overlay';
import { Button, Card, Field, Heading, Row, T } from './ui';
import { INFO } from '@/data/copy';
import { translate } from '@/i18n';
import { askWithReason } from '@/lib/permissions';
import { useSavedFlash } from '@/lib/useSaved';

const YEAR = new Date().getFullYear();
// India's DPDP Act needs a parent's consent for anyone under 18, which the app can't collect yet.
const MIN_AGE = 18;

/** The round photo with a camera badge. Tap it to take or choose a picture, or remove it. */
function PhotoPicker() {
  const photo = useApp((s) => s.photoUrl);
  const update = useApp((s) => s.set);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (camera: boolean) => {
    setError('');
    if (Platform.OS !== 'web') {
      const l = useApp.getState().role === 'artisan' ? useApp.getState().artisanLang : 'en';
      const text = { title: translate(l, 'perm_t'), body: translate(l, camera ? 'perm_cam_b' : 'perm_photo_b'), ok: translate(l, 'perm_ok'), cancel: translate(l, 'not_now'), settings: translate(l, 'perm_settings') };
      const ok = camera
        ? await askWithReason(ImagePicker.getCameraPermissionsAsync, ImagePicker.requestCameraPermissionsAsync, text)
        : await askWithReason(() => ImagePicker.getMediaLibraryPermissionsAsync(), () => ImagePicker.requestMediaLibraryPermissionsAsync(), text);
      if (!ok) return;
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8, exif: false, cameraType: ImagePicker.CameraType.front };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets[0]) return;
    setBusy(true);
    try {
      update({ photoUrl: await saveMyPhoto(r.assets[0].uri) });
      setOpen(false);
      toast('Photo updated');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await removeMyPhoto();
      update({ photoUrl: '' });
      setOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={st.photo}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={photo ? 'Change your photo' : 'Add your photo'} disabled={busy}>
        <MyAvatar size="xl" camera />
      </Pressable>
      {busy ? <ActivityIndicator color={colors.red} /> : !open && <T v="footnote" tone="mute">{photo ? 'Tap to change your photo' : 'Tap to add your photo'}</T>}
      {open && !busy && (
        <Row gap="sm" wrap style={st.center}>
          <Button small kind="soft" icon="cam" title="Take photo" onPress={() => pick(true)} />
          <Button small kind="soft" icon="upload" title="Choose photo" onPress={() => pick(false)} />
          {!!photo && <Button small kind="outline" title="Remove" onPress={remove} />}
        </Row>
      )}
      {!!error && <T v="subhead" tone="red" center accessibilityLiveRegion="polite">{error}</T>}
    </View>
  );
}

/** step: where this sits in a new account's set-up, shown as "Step 1 of 2" (board 306). */
export function ProfileSheet({ first, onDone, step }: { first?: boolean; onDone?: () => void; step?: [number, number] }) {
  const { saved, flash } = useSavedFlash(900);
  const lang = useApp((s) => (s.role === 'artisan' ? s.artisanLang : 'en'));
  const update = useApp((s) => s.set);
  const [loaded, setLoaded] = useState(false);
  const [name, setNameText] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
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
          setMobile(p.mobile);
          update({ photoUrl: p.photo });
        }
      })
      .catch(() => null)
      .finally(() => setLoaded(true));
  }, [update]);

  const save = async () => {
    setError('');
    const n = Number(age);
    if (!name.trim()) return setError('Add your name');
    if (age && (!Number.isInteger(n) || n < MIN_AGE || n > 110)) {
      return setError(n > 0 && n < MIN_AGE ? `Pahun is for people aged ${MIN_AGE} and over.` : 'Enter your age in years');
    }
    setBusy(true);
    try {
      const saved = await saveMyProfile({ name, city, state, mobile, birthYear: age ? YEAR - n : null });
      update({ displayName: saved.name });
      if (first) {
        closeSheet();
        toast(`Welcome, ${saved.name.split(' ')[0]}`);
        onDone?.();
      } else {
        // "Saved ✓" on the button itself, then the sheet closes.
        flash(() => { closeSheet(); onDone?.(); });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) return <Card center><ActivityIndicator color={colors.red} /></Card>;
  return (
    <>
      {!!step && <T v="footnote" tone="mute">{translate(lang, 'step_of').replace('{n}', String(step[0])).replace('{of}', String(step[1]))}</T>}
      <Heading text={first ? 'Set up your profile' : 'Edit profile'} />
      {first && <T v="subhead" tone="mute">Tell artisans a little about you. You can change this any time in Profile.</T>}
      <PhotoPicker />
      <Field label="Your name" value={name} onChangeText={setNameText} placeholder="Full name" autoComplete="name" textContentType="name" maxLength={80} />
      <Field label="Age" value={age} onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 3))} placeholder="Years" keyboardType="number-pad" maxLength={3} />
      <Field label="Mobile number" info={INFO.mobile} value={mobile} onChangeText={setMobile} placeholder="+91 98765 43210" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={20} />
      <Field label="City" value={city} onChangeText={setCity} placeholder="Jaipur" autoComplete="postal-address-locality" textContentType="addressCity" maxLength={80} />
      <Field label="State" value={state} onChangeText={setState} placeholder="Rajasthan" autoComplete="postal-address-region" textContentType="addressState" maxLength={60} />
      {!!email && <T v="footnote" tone="mute">Signed in as {email}</T>}
      {!!error && <T v="subhead" tone="red" accessibilityLiveRegion="polite">{error}</T>}
      <Button icon={saved ? 'check' : undefined} title={saved ? translate(lang, 'saved_ok') : busy ? 'Saving…' : first ? 'Continue' : 'Save'} onPress={save} disabled={busy || saved} />
    </>
  );
}

const st = StyleSheet.create({
  photo: { alignItems: 'center', gap: space.sm },
  center: { justifyContent: 'center' },
});
