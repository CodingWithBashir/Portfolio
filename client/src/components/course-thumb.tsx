/* Uses a plain <img> because thumbnails are served by our own API, not an image optimizer. */
export function CourseThumb({ src, title }: { src: string | null; title: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" aria-hidden />;
  }
  return (
    <div aria-hidden className="flex aspect-video w-full items-end bg-gradient-to-br from-accent/25 via-surface-2 to-transparent p-6">
      <span className="font-mono text-5xl font-bold text-fg/10">{title.charAt(0)}</span>
    </div>
  );
}
