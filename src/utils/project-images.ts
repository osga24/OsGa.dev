import type { ImageMetadata } from "astro";

export type ProjectImage = {
  /** File name without extension, used as the key for captions. */
  name: string;
  src: ImageMetadata;
};

const modules = import.meta.glob<ImageMetadata>(
  "../assets/projects/*/*.{png,jpg,jpeg,webp,avif}",
  { eager: true, import: "default" },
);

const imagesBySlug = new Map<string, ProjectImage[]>();

for (const [path, src] of Object.entries(modules)) {
  const [slug, file] = path.split("/").slice(-2);
  const images = imagesBySlug.get(slug) ?? [];
  images.push({ name: file.replace(/\.[^.]+$/, ""), src });
  imagesBySlug.set(slug, images);
}

// `cover` leads; the rest follow file name order (01-…, 02-…).
for (const images of imagesBySlug.values()) {
  images.sort((a, b) =>
    a.name === "cover"
      ? -1
      : b.name === "cover"
        ? 1
        : a.name.localeCompare(b.name, undefined, { numeric: true }),
  );
}

export const getProjectImages = (slug: string): readonly ProjectImage[] =>
  imagesBySlug.get(slug) ?? [];
