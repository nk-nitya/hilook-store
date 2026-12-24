import { expect, it } from "vitest";
import { isPhoto } from "./image-type";

const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

it("accepts real photos", () => {
  expect(isPhoto(bytes("\xff\xd8\xff\xe0"))).toBe(true);
  expect(isPhoto(bytes("\x89PNG\r\n\x1a\n"))).toBe(true);
  expect(isPhoto(bytes("RIFF\x10\x00\x00\x00WEBPVP8 "))).toBe(true);
});
it("refuses other files", () => {
  for (const f of ["<html><script>", "%PDF-1.7", "MZ\x90", "RIFF\x10\x00\x00\x00WAVE", ""]) expect(isPhoto(bytes(f))).toBe(false);
});
