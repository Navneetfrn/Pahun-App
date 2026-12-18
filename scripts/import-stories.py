"""Makes the app's Stories (src/data/stories.ts) from the website's stories, so both say the same thing.

Run from this repo: python3 scripts/import-stories.py ../pahun-website
Reads tools/stories.json and tools/stories/<file> there. Each body is plain HTML (h2, p, ul, ol, li,
figure); links become plain text, and each story links to its craft page in the app. Photos come
from assets/images/stories/<name>.jpg: the website's img/stories/<name>.jpg at 900 x 600.
Needs beautifulsoup4.
"""
import json, os, re, sys
from bs4 import BeautifulSoup

site = sys.argv[1] if len(sys.argv) > 1 else '../pahun-website'
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
posts = json.load(open(os.path.join(site, 'tools', 'stories.json'), encoding='utf-8'))
clean = lambda s: re.sub(r'\s+', ' ', s).strip()
pics = []

def pic(src):
    m = re.match(r'img/stories/([a-z0-9-]+)\.jpg$', src or '')
    if not m:
        return None
    name = m.group(1)
    if not os.path.exists(os.path.join(here, 'assets', 'images', 'stories', name + '.jpg')):
        sys.exit(f'Missing assets/images/stories/{name}.jpg: copy it from {site}/img/stories at 900 x 600')
    if name not in pics:
        pics.append(name)
    return name

out = []
for p in posts:
    if not p['pic'] or not p['pic'].startswith('img/stories/'):
        continue  # only stories with their own 3:2 photo go in the app
    soup = BeautifulSoup(open(os.path.join(site, 'tools', 'stories', p['file']), encoding='utf-8').read(), 'html.parser')
    blocks = []
    for el in soup.find_all(['h2', 'p', 'li', 'figure'], recursive=True):
        if el.name == 'figure':
            img = el.find('img')
            blocks.append({'t': 'img', 'img': pic(img['src']), 'alt': img.get('alt', ''), 'text': clean(el.find('figcaption').get_text())})
        elif el.name == 'li':
            b = {'t': 'ol' if el.parent.name == 'ol' else 'li', 'text': clean(el.get_text())}
            if b['t'] == 'ol':
                b['n'] = el.parent.find_all('li', recursive=False).index(el) + 1
            blocks.append(b)
        elif el.name == 'h2':
            blocks.append({'t': 'h', 'text': clean(el.get_text())})
        elif not el.find_parent('figure'):
            blocks.append({'t': 'p', 'text': clean(el.get_text())})
    out.append({'id': p['file'][len('story-'):-len('.html')], 'title': p['title'], 'summary': p['desc'], 'section': p['section'],
                'date': p['shown'], 'craft': p['craft'], 'img': pic(p['pic']), 'alt': p['alt'],
                'credit': clean(BeautifulSoup(p['credit'], 'html.parser').get_text()), 'web': f'https://pahun.in/{p["file"]}', 'blocks': blocks})

ts = ['/* Made by scripts/import-stories.py from the website\'s stories (Pahun-Website tools/stories). Do not edit by hand. */',
      "import type { ImageSourcePropType } from 'react-native';", '',
      "export type StoryBlock = { t: 'h' | 'p' | 'li' | 'ol' | 'img'; text: string; n?: number; img?: StoryImage; alt?: string };",
      'export type Story = { id: string; title: string; summary: string; section: string; date: string; craft: string | null; img: StoryImage; alt: string; credit: string; web: string; blocks: StoryBlock[] };',
      '', 'export const STORY_IMG = {']
ts += [f"  '{n}': require('../../assets/images/stories/{n}.jpg')," for n in pics]
ts += ['} satisfies Record<string, ImageSourcePropType>;', 'export type StoryImage = keyof typeof STORY_IMG;', '',
       f'export const STORIES: Story[] = {json.dumps(out, ensure_ascii=False, indent=1)};', '',
       'export const storyById = (id: string) => STORIES.find((s) => s.id === id);', '']
open(os.path.join(here, 'src', 'data', 'stories.ts'), 'w', encoding='utf-8').write('\n'.join(ts))
print(f'{len(out)} stories, {len(pics)} photos')
