/** A site picture at a sensible size, through the site's own image service. */
export const sized = (src: string, width: 640 | 750 | 828 | 1080 | 1200 | 1920 = 1080) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
