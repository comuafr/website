import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

// Toutes les images envoyées depuis l'admin vivent dans src/assets/uploads.
// Le contenu les référence par chemin (`/src/assets/uploads/photo.webp`) ; on les
// résout ici pour qu'elles passent par astro:assets (redimensionnement, AVIF/WebP).
const uploads = import.meta.glob<ImageMetadata>('/src/assets/uploads/**/*.{png,jpg,jpeg,webp,avif,gif}', {
  eager: true,
  import: 'default',
});

export function resolveImage(path: string): ImageMetadata {
  const key = path.startsWith('/src/assets/uploads/') ? path : `/src/assets/uploads/${path.split('/').pop()}`;
  const image = uploads[key];
  if (!image) {
    throw new Error(`Image introuvable : « ${path} ». Elle doit se trouver dans src/assets/uploads/.`);
  }
  return image;
}

/** Adresse d'une version JPEG de 1200 px : image de partage et données structurées des fiches. */
export async function shareImageSrc(image: ImageMetadata): Promise<string> {
  return (await getImage({ src: image, width: 1200, format: 'jpg' })).src;
}
