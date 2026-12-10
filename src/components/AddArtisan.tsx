import { View } from 'react-native';
import { closeSheet, openSheet, toast } from './overlay';
import { Button, Field, T } from './ui';

/** Patrons can nominate an artisan they know; Pahun asks consent and books a verification visit. */
export function openAddArtisan() {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Add an artisan you know</T>
      <Field label="Name" />
      <Field label="Craft and village" />
      <Field label="Their phone (we ask consent first)" keyboardType="phone-pad" />
      <Button
        title="Send for a verification visit"
        onPress={() => {
          closeSheet();
          toast('Thank you. Our team will contact them for consent and a visit.');
        }}
      />
    </View>,
  );
}
