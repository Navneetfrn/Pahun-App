import { useState } from 'react';
import { router } from 'expo-router';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Col, Field, Foot, Heading, Header, Pill, Row, Screen, Segmented, T, Chip } from '@/components/ui';
import { CLASS_CITIES } from '@/data/classes';
import { INFO } from '@/data/copy';
import { useT } from '@/i18n';
import { api } from '@/services/api';
import { config } from '@/services/config';
import { useApp } from '@/store/app';

const SEATS = [10, 15, 20, 30];
const WINDOW = [7, 14, 21];

/**
 * Artisan asks Pahun to organise an offline class. The artisan picks what, where and how many
 * seats; Pahun finds the venue, does the publicity and takes the bookings. Free classes are the
 * default because they bring new patrons.
 */
export default function OrganizeClass() {
  const t = useT();
  const addMyClass = useApp((s) => s.addMyClass);
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(CLASS_CITIES[0]);
  const [seats, setSeats] = useState(20);
  const [paid, setPaid] = useState(0);
  const [price, setPrice] = useState('');
  const [days, setDays] = useState(14);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!title.trim()) return toast(t('clsTeach'));
    const inr = paid ? Math.max(parseInt(price, 10) || 0, 0) : 0;
    if (paid && !inr) return toast(t('clsPrice'));
    setBusy(true);
    try {
      // The server decides the venue, the final price and the booking dates; this is only the ask.
      if (!config.demoMode) await api('/classes/request', { body: { title: title.trim(), city, seats, inr, days } });
      addMyClass({
        id: `mine-${Date.now()}`, by: 'me', title: title.trim(), city, venue: '', when: '', hours: '', closes: '',
        daysLeft: days, seats, booked: 0, inr, img: 'upload_thumb', takeHome: '', stage: 'asked',
      });
      toast(t('clsAsked'));
      router.replace('/fairs');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const steps = [t('clsStep1'), t('clsStep2'), t('clsStep3'), t('clsStep4')];
  return (
    <Screen bottom>
      <Header title={t('clsOrganize')} info={INFO.organizeClass} />
      <Body>
        <Card tone="panel">
          <Col gap="sm">
            {steps.map((s, i) => (
              <Row key={s} gap="sm"><Pill text={String(i + 1)} kind={i === 0 ? 'solid' : 'tint'} /><T v="callout">{s}</T></Row>
            ))}
          </Col>
        </Card>
        <Field label={t('clsTeach')} value={title} onChangeText={setTitle} placeholder="Madhubani for beginners" maxLength={48} />
        <Heading text={t('clsCity')} v="headline" />
        <Row wrap gap="sm">{CLASS_CITIES.map((c) => <Chip key={c} text={c} on={c === city} onPress={() => setCity(c)} />)}</Row>
        <Heading text={t('clsSeats')} v="headline" />
        <Row wrap gap="sm">{SEATS.map((n) => <Chip key={n} text={String(n)} on={n === seats} onPress={() => setSeats(n)} />)}</Row>
        <Segmented items={[t('clsFree'), t('clsPaid')]} value={paid} onChange={setPaid} />
        {paid === 1 && <Field label={t('clsPrice')} value={price} onChangeText={(v) => setPrice(v.replace(/\D/g, ''))} placeholder="1200" keyboardType="number-pad" maxLength={5} />}
        <Heading text={t('clsWindow')} info={INFO.bookingWindow} v="headline" />
        <Row wrap gap="sm">{WINDOW.map((n) => <Chip key={n} text={`${n} ${t('clsDays')}`} on={n === days} onPress={() => setDays(n)} />)}</Row>
      </Body>
      <Foot>
        <Button flex icon="check" title={busy ? '…' : t('clsSend')} onPress={send} disabled={busy} />
      </Foot>
    </Screen>
  );
}
