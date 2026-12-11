import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { closeSheet, openSheet } from './overlay';
import { Button, Heading, Hero, Note, T } from './ui';

/** Video sheet. Real lessons stream from the CDN once artisans upload them. */
export function openVideo(title = 'Craft process') {
  openSheet(
    <>
      <Hero src={IMG.learn_hero} h="hero" play />
      <Heading text={title} v="headline" info={INFO.captions} />
      <Note tone="panel"><T v="callout">"Tying threads where colour must not go…"</T></Note>
    </>,
  );
}

export function openLive() {
  openSheet(
    <>
      <Hero src={IMG.v4} h="hero" tag="● Live" />
      <T v="headline">Madhubani borders with Ananya Devi</T>
      <T v="subhead" tone="mute">218 watching</T>
      <Button title="Leave" onPress={closeSheet} />
    </>,
  );
}
