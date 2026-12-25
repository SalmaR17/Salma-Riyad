import type { Item } from './atlas';
import galleries from './framerGalleriesOriginal.json';
import sizes from './gallerySizes.json';
// Screens, labels and captions of the InvOS pages, in their original order
type Source = { image: string; label: string; title: string; caption?: string };
// Two research boards were up to 20,000px wide, too big for phones to open. These are smaller copies.
const lighter: Record<string, [string, number, number]> = {
  '/framer-original/YeZAjKxJcU2Ap5tItEdNvnOhwE.png': ['/media/store/research-competitors.webp', 5000, 3186],
  '/framer-original/pj4V2VxLnoaXvKnNfzSQ0qKMrDs.png': ['/media/store/research-dark-theme.webp', 4000, 2999],
};
export const gallery = (project: 'InvOS Configurator' | 'InvOS Store', name: string): Item[] =>
  (galleries as unknown as Record<string, Source[]>)[`${project} / ${name}`].map((i) => {
    const [w, h] = (sizes as unknown as Record<string, number[]>)[i.image];
    const [src, sw, sh] = lighter[i.image] ?? [i.image, w, h];
    return { src, w: sw, h: sh, label: i.label, title: i.title, caption: i.caption, alt: name === 'Early sketches' ? `Sketch: ${i.caption}` : i.title };
  });
