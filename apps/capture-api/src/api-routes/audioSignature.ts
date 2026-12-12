/**
 * Works out what an audio file really is from its first bytes.
 *
 * The contract says a media `contentType` is "as found by inspecting the file,
 * not as the browser claimed", so the upload route compares what the client
 * said with what the bytes say. A text file renamed to `story.mp3` fails here.
 *
 * Only the formats the API accepts are recognised. Pure, so it needs no
 * database to test.
 */

/**
 * Looks at the start of a file and names its format.
 *
 * - mp3: an `ID3` tag, or an MPEG audio frame (sync bits `FF Ex`, with a layer
 *   that is not 00, which is AAC and not mp3)
 * - ogg: `OggS`
 * - webm: the EBML header `1A 45 DF A3`
 * - mp4/m4a: `ftyp` at byte 4
 *
 * webm can hold video as well as audio, and the first bytes cannot tell the
 * two apart. That is accepted here; probing the streams is a later job.
 *
 * @param bytes - At least the first 12 bytes of the file.
 * @returns A MIME type from the accepted list, or `null` when the bytes match none.
 */
export function sniffAudioType(bytes: Uint8Array): string | null {
  //Less than 4 bytes cause 4 bytes is too litle to idenfity audio format.
  if (bytes.length < 4) return null;

  /**
   * Helper function that answers: do the bytes at position `start` spell out `text`?
   * Used for the signatures that are plain ASCII letters (`ID3`, `OggS`, `ftyp`).
   * Helps determine type.
   *
   * @param start -  Where in the file to start comparing, counting from 0. `ftyp`
   *   is checked at 4, because an mp4 file starts with a 4-byte box size.
   * @param text - The letters to look for, such as `"OggS"`. Each letter is
   *   compared with one byte by its character code.
   * @returns `true` when the file is long enough and every byte from `start`
   *   matches the letters of `text`; `false` when the file is too short or any
   *   byte differs.
   */
  const ascii = (start: number, text: string) =>
    bytes.length >= start + text.length &&
    [...text].every((char, i) => bytes[start + i] === char.charCodeAt(0));

  if (ascii(0, "ID3")) return "audio/mpeg";
  if (ascii(0, "OggS")) return "audio/ogg";
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return "audio/webm";
  }
  if (ascii(4, "ftyp")) return "audio/mp4";

  //Get second byte.  if it doesnt exist use 0 insted of undefined
  const second = bytes[1] ?? 0;
  //test first two bytes of file with three questions. All three must be yes. rules out if its mp3. returns audio/mpeg
  if (bytes[0] === 0xff && (second & 0xe0) === 0xe0 && (second & 0x06) !== 0) {
    return "audio/mpeg";
  }
  return null;
}
