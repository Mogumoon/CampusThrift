export type ImageType = { mime: string; extension: "jpg" | "png" | "webp" };

// Content-Type dari klien mudah dipalsukan, jadi tipe gambar ditentukan dari header file.
export function detectImageType(buffer: Buffer): ImageType | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, index) => buffer[index] === byte)) {
    return { mime: "image/png", extension: "png" };
  }

  const riff = buffer.subarray(0, 4).toString("ascii") === "RIFF";
  const webp = buffer.subarray(8, 12).toString("ascii") === "WEBP";
  if (riff && webp) {
    return { mime: "image/webp", extension: "webp" };
  }

  return null;
}
