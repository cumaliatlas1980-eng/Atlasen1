export const MAX_DESIGNER_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_DESIGNER_ASSETS_PER_SUBMISSION = 10;

export type SupportedDesignerImage = {
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
  extension: 'jpg' | 'png' | 'webp';
};

export function inspectDesignerImage(
  bytes: Uint8Array,
  declaredContentType: string,
): SupportedDesignerImage | null {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_DESIGNER_IMAGE_BYTES) return null;

  const jpeg = bytes.byteLength >= 3
    && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.byteLength >= 8
    && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
    && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const webp = bytes.byteLength >= 12
    && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;

  if (jpeg && declaredContentType === 'image/jpeg') return { contentType: 'image/jpeg', extension: 'jpg' };
  if (png && declaredContentType === 'image/png') return { contentType: 'image/png', extension: 'png' };
  if (webp && declaredContentType === 'image/webp') return { contentType: 'image/webp', extension: 'webp' };
  return null;
}

export function sanitizeDesignerFilename(input: string, extension: string): string {
  const normalized = input.normalize('NFKC')
    .replace(/[\\/]/g, '-')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 255);
  return normalized || `design.${extension}`;
}
