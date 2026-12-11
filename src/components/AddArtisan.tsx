import { INFO } from '@/data/copy';
import { closeSheet, openSheet, toast } from './overlay';
import { Button, Field, Heading } from './ui';

/** Patrons nominate an artisan they know; Pahun asks consent and books a verification visit. */
export function openAddArtisan() {
  openSheet(
    <>
      <Heading text="Add an artisan you know" info={INFO.addArtisan} />
      <Field label="Name" />
      <Field label="Craft and village" />
      <Field label="Their phone" keyboardType="phone-pad" />
      <Button title="Send for verification" onPress={() => { closeSheet(); toast('Thank you. We will contact them.'); }} />
    </>,
  );
}
