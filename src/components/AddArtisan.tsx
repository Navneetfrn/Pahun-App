import { useState } from 'react';
import { Linking } from 'react-native';
import { INFO } from '@/data/copy';
import { inviteArtisan } from '@/services/community';
import { closeSheet, openSheet, toast, useSheetDirty } from './overlay';
import { Button, Field, Heading, T } from './ui';

function InviteDone({ name }: { name: string }) {
  const first = name.split(' ')[0];
  const text = `Namaste ${first}, I would love to see your work on Pahun, where patrons across India buy straight from artisans. You can join here: https://pahun.in/join.html?as=artisan`;
  return (
    <>
      <T v="title3">Thank you for bringing {first}</T>
      <T v="callout">Pahun will ask for {first}’s consent, then visit to verify their craft. You can also send them the join link yourself.</T>
      <Button icon="wa" title={`Send ${first} the link on WhatsApp`} onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(text)}`).catch(() => toast('Could not open WhatsApp'))} />
      <Button kind="outline" title="Done" onPress={closeSheet} />
    </>
  );
}

function AddArtisanSheet() {
  const [name, setName] = useState('');
  const [craft, setCraft] = useState('');
  useSheetDirty(!!(name.trim() || craft.trim()));
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!name.trim()) return toast('Add their name');
    if (phone.replace(/\D/g, '').length < 10) return toast('Add their 10-digit mobile number');
    setBusy(true);
    try {
      await inviteArtisan({ name: name.trim(), craft: craft.trim(), village: village.trim(), phone });
      closeSheet();
      setTimeout(() => openSheet(<InviteDone name={name.trim()} />), 300);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text="Bring an artisan you know" info={INFO.addArtisan} />
      <T v="subhead" tone="mute">Someone whose craft you love who isn’t on Pahun yet.</T>
      <Field label="Name" value={name} onChangeText={setName} maxLength={80} />
      <Field label="Craft" value={craft} onChangeText={setCraft} maxLength={80} placeholder="For example, Kantha embroidery" />
      <Field label="Village or town" value={village} onChangeText={setVillage} maxLength={80} />
      <Field label="Their mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={16} />
      <T v="footnote" tone="mute">Only the Pahun team sees the number, to ask for their consent.</T>
      <Button title={busy ? 'Sending…' : 'Send for verification'} onPress={send} disabled={busy} />
    </>
  );
}

/** Patrons bring an artisan they know; Pahun asks consent and verifies the craft. */
export function openAddArtisan() {
  openSheet(<AddArtisanSheet />);
}
