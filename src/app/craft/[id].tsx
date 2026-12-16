import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, CartButton, craftImage, statusKind } from '@/components/common';
import { Fold } from '@/components/Fold';
import { Body, Button, Card, Heading, Header, List, ListRow, Photo, Pill, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { craftById, useCatalogue } from '@/data/crafts';
import { findArtisans } from '@/data/tags';
import { contentUri, loadCraft, type CraftDetail } from '@/services/content';
import { colors, imageHeight, radius } from '@/theme';
import { LoadError, Loading } from '@/components/LoadState';
import { NetworkError } from '@/services/api';
import { isWebLink } from '@/lib/links';

/** Content-pack links open only if they are plain web addresses. */
const openSource = (url: string) => { if (isWebLink(url)) Linking.openURL(url).catch(() => null); };

/**
 * One craft. The index line (name, state, status) is bundled; the story, steps, sources and
 * photo come from the content pack and load when this screen opens.
 */
export default function CraftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useCatalogue((s) => s.version); // a craft published after launch appears once the list loads
  const c = craftById(id);
  const [d, setD] = useState<CraftDetail | null | undefined>(undefined);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let live = true;
    if (c) loadCraft(c.id).then((x) => live && setD(x)).catch(() => live && setD(null));
    return () => { live = false; };
  }, [c, tries]);
  const retry = () => { setD(undefined); setTries((n) => n + 1); };
  if (!c) return <Screen><Header title="Not found" /></Screen>;

  const arts = findArtisans({ craft: c.id });
  const photo = d?.photos?.[0];
  const src = craftImage(c) ?? (photo ? { uri: contentUri(photo.src)! } : undefined);

  return (
    <Screen>
      <Header title={c.name} right={<CartButton />} />
      <Body>
        {src ? <Photo src={src} h="hero" label={c.name} /> : <View style={st.ph}><T v="title1" tone="mute" center>{c.name}</T></View>}
        {photo && !c.img && (
          <T v="caption" tone="mute" onPress={() => openSource(photo.source)}>Photo: {photo.credit} · {photo.licence}</T>
        )}
        <T v="callout">{c.summary}</T>
        <Row wrap gap="xs">
          <Pill text={c.state} icon="pin" kind="outline" />
          <Pill text={c.category} kind="panel" />
          <Pill text={c.status} kind={statusKind(c.sc)} />
          {c.gi === 'yes' && <Pill text={c.giNo ? `GI No. ${c.giNo}` : 'GI-tagged'} icon="badge" kind="solid" />}
        </Row>

        <Heading text="About the craft" info={INFO.craftContent} />
        {d === undefined ? (
          <Loading />
        ) : d ? (
          <List>
            <Fold title="The story" icon="book" open><T v="body">{d.story}</T></Fold>
            {/* Crafts added from the GI Registry have no steps or materials yet: hide empty sections. */}
            {d.steps.length > 0 && (
              <Fold title="How it's made" icon="hand">
                {d.steps.map((s, i) => <T key={s} v="body">{i + 1}. {s}</T>)}
              </Fold>
            )}
            {d.materials.length > 0 && (
              <Fold title="Materials" icon="palette">
                {d.materials.map((m) => <T key={m} v="body">• {m}</T>)}
              </Fold>
            )}
            <Fold title="Sources" icon="link" last>
              {d.sources.filter(([, url]) => isWebLink(url)).map(([label, url]) => <T key={url} v="subhead" tone="red" onPress={() => openSource(url)}>{label}</T>)}
              {c.gi === 'check' && <T v="footnote" tone="mute">GI status to be confirmed</T>}
            </Fold>
          </List>
        ) : (
          <LoadError error={new NetworkError()} onRetry={retry} />
        )}

        <Heading text="Artisans to support" info={INFO.tags} />
        {arts.length ? (
          <List>{arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === arts.length - 1} />)}</List>
        ) : (
          <Card tone="tint">
            <Heading text="No artisan listed yet" v="headline" info={INFO.addArtisan} />
            <Button small kind="outline" title="Add one you know" onPress={openAddArtisan} />
          </Card>
        )}
        <Button kind="outline" icon="users" title={`More from ${c.state}`} onPress={() => router.push({ pathname: '/discover', params: { state: c.state } })} />
        <List><ListRow icon="book" title={`Learn ${c.name}`} chevron last onPress={() => router.push('/learn')} /></List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  ph: { height: imageHeight.hero, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
});
