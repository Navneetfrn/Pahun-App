import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LangGrid } from '@/components/LangGrid';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { OrDivider, SocialSignIn } from '@/components/SocialSignIn';
import { ProfileSheet } from '@/components/ProfileSheet';
import { StickerScan } from '@/components/StickerScan';
import { translate, useT } from '@/i18n';
import * as WebBrowser from 'expo-web-browser';
import { Body, Button, Card, CheckBox, Field, Heading, InfoButton, Row, Screen, Segmented, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { finishOAuth, isEmail, requestEmailOtp, requestOtp, signInWithProvider, verifyEmailOtp, verifyOtp, type Provider } from '@/services/auth';
import { config } from '@/services/config';
import { offerPush } from '@/services/notifications';
import { useApp, type Role } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const ROLES: [Role, keyof typeof IMG, string, string][] = [
  ['artisan', 'ic_artisan', 'Artisan', 'I make and sell crafts'],
  ['patron', 'ic_patron', 'Patron', 'I discover and support'],
];

function enter(role: Role) {
  closeSheet();
  // Artisans need to hear about orders from day one: offer notifications now, in their language.
  // Patrons are offered them at their first follow (services/notifications.ts).
  if (role === 'artisan') {
    const l = useApp.getState().artisanLang;
    offerPush({ title: translate(l, 'push_t'), body: translate(l, 'push_b'), ok: translate(l, 'push_ok'), cancel: translate(l, 'not_now'), settings: translate(l, 'perm_settings') }).catch(() => null);
  }
  // Came from a stall sticker (or another link) before signing in: go there now.
  const next = useApp.getState().afterSignIn;
  if (next) {
    useApp.getState().setAfterSignIn(null);
    router.replace(next.href as never);
    return;
  }
  router.replace(role === 'patron' ? '/explore' : '/followers');
}

function ArtisanOnboarding({ step }: { step?: [number, number] }) {
  const lang = useApp((s) => s.artisanLang);
  const setLang = useApp((s) => s.setLang);
  const t = useT();
  // Sent with the stall sticker, which makes the artisan's page. (Without a sticker there is no
  // place to save them yet: the partner checks collect them.)
  const [craft, setCraft] = useState('');
  const [village, setVillage] = useState('');
  return (
    <>
      {!!step && <T v="footnote" tone="mute">{t('step_of').replace('{n}', String(step[0])).replace('{of}', String(step[1]))}</T>}
      <Heading text="About your craft" info={INFO.verifyVisit} />
      <Field label="Craft" placeholder="Madhubani painting" value={craft} onChangeText={setCraft} maxLength={60} />
      <Field label="Village" placeholder="Ranti, Madhubani" value={village} onChangeText={setVillage} maxLength={80} />
      <Heading text="Your language · आपकी भाषा" v="headline" info={INFO.languages} />
      <LangGrid value={lang} onPick={setLang} />
      <Button kind="outline" icon="link" title={t('stkTitle')} onPress={() => openSheet(<StickerScan craft={craft.trim()} village={village.trim()} onDone={() => enter('artisan')} />)} />
      <Button title="Continue" onPress={() => enter('artisan')} />
    </>
  );
}

/**
 * After sign-in: a new account first sets up its profile (name, age, city). Then artisans tell
 * us about their craft and patrons go straight to Explore.
 */
function afterSignIn(role: Role, isNew = false) {
  // A new artisan has two set-up steps, each labelled "Step n of 2"; a new patron has one.
  const steps = isNew && !config.demoMode && role === 'artisan';
  const next = () => (role === 'artisan' ? openSheet(<ArtisanOnboarding step={steps ? [2, 2] : undefined} />) : enter('patron'));
  if (isNew && !config.demoMode) openSheet(<ProfileSheet first onDone={next} step={steps ? [1, 2] : undefined} />);
  else next();
}

const RESEND_WAIT = 30;
const MAX_RESENDS = 3;

function OtpSheet({ phone, email, role }: { phone?: string; email?: string; role: Role }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signIn = useApp((s) => s.signIn);
  // A new code can be asked for after 30 seconds, three times (board 471). The server has its
  // own limits too; this keeps people from tapping again before the first code arrives.
  const [wait, setWait] = useState(RESEND_WAIT);
  const [sends, setSends] = useState(0);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  const resend = async () => {
    if (wait > 0 || sends >= MAX_RESENDS) return;
    setError('');
    setSends((n) => n + 1);
    setWait(RESEND_WAIT);
    try {
      if (email) await requestEmailOtp(email, role);
      else await requestOtp(phone ?? '', role);
      setCode('');
      setError('A new code is on its way. Use only the newest one.');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const verify = async () => {
    setBusy(true);
    setError('');
    try {
      const r = email ? await verifyEmailOtp(email, code, role) : await verifyOtp(phone ?? '', code, role);
      signIn(r.role, r.name);
      afterSignIn(r.role, 'isNew' in r && !!r.isNew);
    } catch (e) {
      // Shown inside the sheet: a toast would sit behind it.
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text="Enter the code" info={config.demoMode ? INFO.demo : undefined} />
      <T v="subhead" tone="mute">{email ? `Sent to ${email}` : `Sent to +91 ${phone}`}</T>
      <TextInput
        value={code}
        // Supabase email codes can be 6 to 10 digits (8 on newer projects); never cut them short.
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 10))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        maxFontSizeMultiplier={maxFontScale}
        placeholder="• • • • • •"
        accessibilityLabel="One-time code"
        style={st.otp}
      />
      {!!error && <T v="subhead" tone="red" accessibilityLiveRegion="polite">{error}</T>}
      <Button title={busy ? 'Checking…' : 'Verify'} onPress={verify} disabled={busy || code.length < 4} />
      {sends >= MAX_RESENDS ? (
        <T v="subhead" tone="mute" center>Still no code? Check the number, then try again in 15 minutes.</T>
      ) : wait > 0 ? (
        <T v="subhead" tone="mute" center accessibilityLiveRegion="polite">{`Send a new code in 0:${String(wait).padStart(2, '0')}`}</T>
      ) : (
        <T v="subhead" tone="red" center accessibilityRole="button" onPress={resend}>Send a new code</T>
      )}
    </>
  );
}

const METHODS = ['Mobile number', 'Email'];

/** What we collect and why, in short. The full notice is on the website. Separate from the terms. */
const PRIVACY_ITEMS = [
  'Your mobile number or email, to sign you in with a code.',
  'Your name, city and whether you are a patron or artisan, for your profile.',
  'Who you follow, what you buy and what you upload, to run the app.',
];

function PrivacyNotice({ agreed, onChange }: { agreed: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row gap="xs" style={st.agreeRow}>
      <View style={st.grow}>
        <CheckBox value={agreed} onChange={onChange} label="I am 18 or older and agree to the Terms of use and the Privacy notice">
          <T v="subhead">I am 18 or older and agree to the Terms of use and the Privacy notice</T>
        </CheckBox>
      </View>
      <InfoButton title="Your privacy and the rules" body={<PrivacyDetails />} />
    </Row>
  );
}

/** Everything behind the small (i): what we collect, the rules, and links to the full pages. */
function PrivacyDetails() {
  return (
    <>
      {PRIVACY_ITEMS.map((t) => (
        <T key={t} v="body">{`\u2022 ${t}`}</T>
      ))}
      <T v="subhead" tone="mute">Kept on servers in India. Never sold. Delete your account any time from Settings.</T>
      <T v="subhead" tone="mute">No abuse, harassment, nudity, fake pages or selling outside Pahun. You can report or block anyone, and we act on reports within a day.</T>
      <T v="subhead" tone="red" accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(config.privacyUrl)}>Read the full Privacy notice</T>
      <T v="subhead" tone="red" accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(config.termsUrl)}>Read the Terms of use</T>
    </>
  );
}

export default function Welcome() {
  const [role, setRole] = useState<Role>('patron');
  const [method, setMethod] = useState(0);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<Provider | null>(null);
  const [agreed, setAgreed] = useState(false);
  const signIn = useApp((s) => s.signIn);
  const next = useApp((s) => s.afterSignIn);
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Web: coming back from Google or Apple lands here; finish signing in and move on.
  useEffect(() => {
    finishOAuth()
      .then((r) => {
        if (!r) return;
        signIn(r.role, r.name);
        afterSignIn(r.role, 'isNew' in r && !!r.isNew);
      })
      .catch(() => toast('Sign-in did not finish. Try again.'));
  }, [signIn]);

  const sendCode = async () => {
    if (!agreed) {
      toast('Tick the box to confirm you are 18 or older and agree to the Terms of use and the privacy notice');
      return;
    }
    try {
      if (method === 1) {
        const e = email.trim();
        if (!isEmail(e)) {
          toast('Enter your email address');
          ref.current?.focus();
          return;
        }
        await requestEmailOtp(e, role);
        openSheet(<OtpSheet email={e} role={role} />);
        return;
      }
      // A pasted "+91 98765 43210" or "098765 43210" still counts: keep the last 10 digits.
      let digits = phone.replace(/\D/g, '');
      if ((digits.length === 12 && digits.startsWith('91')) || (digits.length === 11 && digits.startsWith('0'))) digits = digits.slice(-10);
      if (digits.length !== 10) {
        toast('Enter a 10-digit mobile number');
        ref.current?.focus();
        return;
      }
      await requestOtp(digits, role);
      openSheet(<OtpSheet phone={digits} role={role} />);
    } catch (e) {
      toast((e as Error).message);
    }
  };

  const social = async (p: Provider) => {
    if (!agreed) {
      toast('Tick the box to confirm you are 18 or older and agree to the Terms of use and the privacy notice');
      return;
    }
    setBusy(p);
    try {
      const r = await signInWithProvider(p, role);
      if (!r) return; // web: the page is moving to Google/Apple; phone: cancelled
      signIn(r.role, r.name);
      afterSignIn(r.role);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen bottom>
      <Body>
        <Image source={IMG.logo} style={st.logo} contentFit="contain" accessibilityLabel="pahun" />
        <View>
          <T v="largeTitle" center>Welcome</T>
          <T v="callout" tone="mute" center>Connecting artisans & patrons</T>
        </View>
        {next && (
          <Card tone="tint">
            <T v="headline">Sign in to {next.label}</T>
            <T v="subhead" tone="mute">It takes a minute. You will go straight there after the code.</T>
          </Card>
        )}
        <Heading text="I am a…" />
        <Row align="stretch">
          {ROLES.map(([k, img, title, desc]) => (
            <View key={k} style={st.grow}>
              <Card center selected={role === k} onPress={() => setRole(k)}>
                <Image source={IMG[img]} accessibilityLabel="" style={st.roleImg} contentFit="contain" />
                <T v="headline" center>{title}</T>
                <T v="footnote" tone="mute" center>{desc}</T>
              </Card>
            </View>
          ))}
        </Row>
        <Segmented items={METHODS} value={method} onChange={setMethod} />
        {method === 0 ? (
          <View style={st.field}>
            <T v="headline">Mobile number</T>
            <Row gap="xs">
              <View style={st.prefix}><T v="body">+91</T></View>
              <TextInput ref={ref} value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" placeholder="98765 43210"
                placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={[st.input, st.grow]} returnKeyType="done" onSubmitEditing={sendCode} accessibilityLabel="Mobile number" />
            </Row>
          </View>
        ) : (
          <View style={st.field}>
            <T v="headline">Email</T>
            <TextInput ref={ref} value={email} onChangeText={setEmail} keyboardType="email-address" textContentType="emailAddress" autoComplete="email" autoCapitalize="none" autoCorrect={false}
              placeholder="you@example.com" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.input} returnKeyType="done" onSubmitEditing={sendCode} accessibilityLabel="Email" />
          </View>
        )}
        <PrivacyNotice agreed={agreed} onChange={setAgreed} />
        <Button title="Send code" onPress={sendCode} disabled={!agreed} />
        {config.socialSignIn && (
          <>
            <OrDivider />
            <SocialSignIn onPress={social} busy={busy} />
          </>
        )}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  logo: { width: '50%', height: size.avatarXl, alignSelf: 'center' },
  roleImg: { width: size.avatarLg, height: size.avatarLg },
  field: { gap: space.sm },
  prefix: { minHeight: size.input, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: border.hairline, borderColor: colors.line, backgroundColor: colors.panel },
  input: { ...type.body, minHeight: size.input, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: space.md },
  otp: { ...type.title1, minHeight: size.input + space.md, textAlign: 'center', letterSpacing: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  agreeRow: { alignItems: 'center' },
});
