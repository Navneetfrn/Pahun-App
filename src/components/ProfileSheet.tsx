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
      const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return setError(camera ? 'Allow camera access in Settings to take a photo.' : 'Allow photo access in Settings to choose a photo.');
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

export function ProfileSheet({ first, onDone }: { first?: boolean; onDone?: () => void }) {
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
      <PhotoPicker />
      <Field label="Your name" value={name} onChangeText={setNameText} placeholder="Full name" autoComplete="name" textContentType="name" maxLength={80} />
      <Field label="Age" value={age} onChangeText={(t) => setAge(t.replace(/\D/g, '').slice(0, 3))} placeholder="Years" keyboardType="number-pad" maxLength={3} />
      <Field label="Mobile number" info={INFO.mobile} value={mobile} onChangeText={setMobile} placeholder="+91 98765 43210" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={20} />
      <Field label="City" value={city} onChangeText={setCity} placeholder="Jaipur" autoComplete="postal-address-locality" textContentType="addressCity" maxLength={80} />
      <Field label="State" value={state} onChangeText={setState} placeholder="Rajasthan" autoComplete="postal-address-region" textContentType="addressState" maxLength={60} />
      {!!email && <T v="footnote" tone="mute">Signed in as {email}</T>}
      {!!error && <T v="subhead" tone="red" accessibilityLiveRegion="polite">{error}</T>}
      <Button title={busy ? 'Saving…' : first ? 'Continue' : 'Save'} onPress={save} disabled={busy} />
    </>
  );
}

const st = StyleSheet.create({
  photo: { alignItems: 'center', gap: space.sm },
  center: { justifyContent: 'center' },
});
