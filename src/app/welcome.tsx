import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LangGrid } from '@/components/LangGrid';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Field, Heading, InfoButton, LinkText, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { requestOtp, verifyOtp } from '@/services/auth';
import { config } from '@/services/config';
import { registerForPush } from '@/services/notifications';
import { useApp, type Role } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const ROLES: [Role, keyof typeof IMG, string, string][] = [
  ['artisan', 'ic_artisan', 'Artisan', 'I make and sell crafts'],
  ['patron', 'ic_patron', 'Patron', 'I discover and support'],
];

function enter(role: Role) {
  closeSheet();
  registerForPush().catch(() => null);
  router.replace(role === 'patron' ? '/explore' : '/dash');
}

function ArtisanOnboarding() {
  const lang = useApp((s) => s.artisanLang);
  const setLang = useApp((s) => s.setLang);
  return (
    <>
      <Heading text="About your craft" info={INFO.verifyVisit} />
      <Field label="Craft" placeholder="Madhubani painting" />
      <Field label="Village" placeholder="Ranti, Madhubani" />
      <Heading text="Your language · आपकी भाषा" v="headline" info={INFO.languages} />
      <LangGrid value={lang} onPick={setLang} />
      <Button title="Continue" onPress={() => enter('artisan')} />
    </>
  );
}

function OtpSheet({ phone, role }: { phone: string; role: Role }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const signIn = useApp((s) => s.signIn);
  const verify = async () => {
    setBusy(true);
    try {
      const r = await verifyOtp(phone, code, role);
      signIn(r.role, r.name);
      if (r.role === 'artisan') openSheet(<ArtisanOnboarding />);
      else enter('patron');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text="Enter the code" info={config.demoMode ? INFO.demo : undefined} />
      <T v="subhead" tone="mute">Sent to +91 {phone}</T>
      <TextInput
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        maxFontSizeMultiplier={maxFontScale}
        placeholder="• • • •"
        accessibilityLabel="One-time code"
        style={st.otp}
      />
      <Button title={busy ? 'Checking…' : 'Verify'} onPress={verify} disabled={busy || code.length < 4} />
    </>
  );
}

export default function Welcome() {
  const [role, setRole] = useState<Role>('patron');
  const [phone, setPhone] = useState('');
  const signIn = useApp((s) => s.signIn);
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);

  const sendCode = async () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      toast('Enter a 10-digit mobile number');
      ref.current?.focus();
      return;
    }
    try {
      await requestOtp(digits, role);
      openSheet(<OtpSheet phone={digits} role={role} />);
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const google = () => {
    if (!config.demoMode) return toast('Google sign-in: add OAuth IDs');
    signIn(role);
    if (role === 'artisan') openSheet(<ArtisanOnboarding />);
    else enter('patron');
  };

  return (
    <Screen bottom>
      <Body>
        <Image source={IMG.logo} style={st.logo} contentFit="contain" accessibilityLabel="pahun" />
        <View>
          <T v="largeTitle" center>Welcome</T>
          <T v="callout" tone="mute" center>Connecting artisans & patrons</T>
        </View>
        <Heading text="I am a…" />
        <Row align="stretch">
          {ROLES.map(([k, img, title, desc]) => (
            <View key={k} style={st.grow}>
              <Card center selected={role === k} onPress={() => setRole(k)}>
                <Image source={IMG[img]} style={st.roleImg} contentFit="contain" />
                <T v="headline" center>{title}</T>
                <T v="footnote" tone="mute" center>{desc}</T>
              </Card>
            </View>
          ))}
        </Row>
        <View style={st.field}>
          <T v="headline">Mobile number</T>
          <Row gap="xs">
            <View style={st.prefix}><T v="body">+91</T></View>
            <TextInput ref={ref} value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" placeholder="98765 43210"
              placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={[st.input, st.grow]} returnKeyType="done" onSubmitEditing={sendCode} accessibilityLabel="Mobile number" />
          </Row>
        </View>
        <Button title="Send code" onPress={sendCode} />
        <T v="callout" center>Or continue with <LinkText onPress={google}>Google</LinkText></T>
        <Row gap="xs" style={st.centerRow}>
          <T v="footnote" tone="mute">Terms & privacy</T>
          <InfoInline />
        </Row>
      </Body>
    </Screen>
  );
}

const InfoInline = () => <InfoButton title="Terms & privacy" body={INFO.terms} />;

const st = StyleSheet.create({
  grow: { flex: 1 },
  logo: { width: '50%', height: size.avatarXl, alignSelf: 'center' },
  roleImg: { width: size.avatarLg, height: size.avatarLg },
  field: { gap: space.sm },
  prefix: { minHeight: size.input, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: border.hairline, borderColor: colors.line, backgroundColor: colors.panel },
  input: { ...type.body, minHeight: size.input, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md },
  otp: { ...type.title1, minHeight: size.input + space.md, textAlign: 'center', letterSpacing: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  centerRow: { justifyContent: 'center' },
});
