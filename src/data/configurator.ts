import type { Item } from './atlas';
import galleries from './framerGalleriesOriginal.json';
import sizes from './gallerySizes.json';
// Screens, labels and captions of the Configurator page, in their original order
type Source = { image: string; label: string; title: string; caption?: string };
export const gallery = (name: string): Item[] =>
  (galleries as unknown as Record<string, Source[]>)[`InvOS Configurator / ${name}`].map((i) => {
    const [w, h] = (sizes as unknown as Record<string, number[]>)[i.image];
    return { src: i.image, w, h, label: i.label, title: i.title, caption: i.caption, alt: name === 'Early sketches' ? `Sketch: ${i.caption}` : i.title };
  });
