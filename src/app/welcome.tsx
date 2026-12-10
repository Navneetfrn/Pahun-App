import { useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LangGrid } from '@/components/LangGrid';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Field, LinkText, Row, Screen, T, s as ui } from '@/components/ui';
import { IMG } from '@/data/images';
import { requestOtp, verifyOtp } from '@/services/auth';
import { config } from '@/services/config';
import { useApp, type Role } from '@/store/app';
import { colors, fonts } from '@/theme';

const ROLES: [Role, keyof typeof IMG, string, string][] = [
  ['artisan', 'ic_artisan', 'I am an Artisan', 'Sell handicrafts directly, share tutorials and join cultural melas.'],
  ['patron', 'ic_patron', 'I am a Patron', 'Discover authentic art, support artisans and share to your social media.'],
];

function enter(role: Role) {
  closeSheet();
  router.replace(role === 'patron' ? '/explore' : '/dash');
}

function ArtisanOnboarding() {
  const lang = useApp((s) => s.artisanLang);
  const setLang = useApp((s) => s.setLang);
  return (
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Tell us about your craft</T>
      <Field label="Craft" defaultValue="" placeholder="e.g. Madhubani painting" />
      <Field label="Village and district" placeholder="e.g. Ranti, Madhubani" />
      <T v="sm" bold style={{ marginBottom: 6 }}>Choose your language · अपनी भाषा चुनें</T>
      <LangGrid value={lang} onPick={setLang} />
      <T v="sm" mute style={{ marginVertical: 12 }}>A Pahun team member will visit to verify your craft before your first sale.</T>
      <Button title="Continue to dashboard" onPress={() => enter('artisan')} />
    </View>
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
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Enter the code</T>
      <T v="sm" mute>We sent a code to +91 {phone}.{config.demoMode ? ' Demo mode: any 4 digits work.' : ''}</T>
      <TextInput
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        placeholder="• • • •"
        accessibilityLabel="One-time code"
        style={[ui.inp, { textAlign: 'center', fontSize: 24, letterSpacing: 10, marginVertical: 14, fontFamily: fonts.semibold }]}
      />
      <Button title={busy ? 'Checking…' : 'Verify & continue'} onPress={verify} disabled={busy || code.length < 4} />
    </View>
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
      toast('Enter your 10-digit mobile number');
      ref.current?.focus();
      return;
    }
    try {
      await requestOtp(digits);
      openSheet(<OtpSheet phone={digits} role={role} />);
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const google = () => {
    if (!config.demoMode) {
      toast('Google sign-in needs the OAuth client IDs (see README)');
      return;
    }
    signIn(role);
    if (role === 'artisan') openSheet(<ArtisanOnboarding />);
    else enter('patron');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Body style={{ paddingTop: 24 }}>
        <Image source={IMG.logo} style={{ width: 150, height: 82, alignSelf: 'center' }} contentFit="contain" accessibilityLabel="pahun" />
        <T v="h1" style={{ textAlign: 'center', marginTop: 10 }}>Welcome to pahun</T>
        <T mute style={{ textAlign: 'center', marginBottom: 18 }}>Empowering artisans, connecting patrons</T>
        <T bold style={{ marginBottom: 8 }}>Select your role</T>
        <Row style={{ alignItems: 'stretch' }}>
          {ROLES.map(([k, img, title, desc]) => {
            const on = role === k;
            return (
              <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setRole(k)}
                style={{ flex: 1, alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: on ? colors.tint : colors.panel, borderWidth: on ? 2 : 1, borderColor: on ? colors.red : colors.line }}>
                <Image source={IMG[img]} style={{ width: 58, height: 52, marginBottom: 6 }} contentFit="contain" />
                <T bold style={{ textAlign: 'center' }}>{title}</T>
                <T v="xs" mute style={{ textAlign: 'center', marginTop: 3 }}>{desc}</T>
              </Pressable>
            );
          })}
        </Row>
        <View style={{ marginTop: 18 }}>
          <T v="sm" bold style={{ marginBottom: 5 }}>Mobile number</T>
          <Row gap={0}>
            <View style={[ui.inp, { borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 }]}>
              <T v="sm">IN +91</T>
            </View>
            <TextInput ref={ref} value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" placeholder="98765 43210" placeholderTextColor={colors.mute}
              style={[ui.inp, { flex: 1, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }]} returnKeyType="done" onSubmitEditing={sendCode} accessibilityLabel="Mobile number" />
          </Row>
        </View>
        <Button title="Send code" onPress={sendCode} style={{ marginTop: 14 }} />
        <T v="sm" style={{ textAlign: 'center', marginTop: 14 }}>
          Or continue with <LinkText onPress={google}>Google</LinkText>
        </T>
        <T v="xs" mute style={{ textAlign: 'center', marginTop: 24 }}>
          By continuing you agree to Pahun's terms and privacy policy.
        </T>
      </Body>
    </Screen>
  );
}
