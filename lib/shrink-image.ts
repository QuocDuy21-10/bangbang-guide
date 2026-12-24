export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** What a player may pick; what is sent is far smaller. */
export const IMAGE_FILE_MAX = 5 * 1024 * 1024;
/** The game server's limit for one image. */
const UPLOAD_MAX = 1_000_000;
const SIDE_MAX = 1920;

/** Redraws a picture as a JPEG the game server accepts. EXIF (with its GPS position) stays behind. */
export async function shrinkImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file); // upright: it follows the EXIF rotation
  const scale = Math.min(1, SIDE_MAX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const paint = canvas.getContext("2d");
  if (!paint) throw new Error("no canvas");
  paint.fillStyle = "#fff"; // JPEG has no transparency
  paint.fillRect(0, 0, canvas.width, canvas.height);
  paint.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.85, 0.7, 0.5, 0.3]) {
    const jpeg = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", quality)
    );
    if (jpeg && jpeg.size <= UPLOAD_MAX) return jpeg;
  }
  throw new Error("still too large");
}
