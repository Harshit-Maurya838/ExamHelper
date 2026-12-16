import { validateSet } from "./validate.mjs";

// A shared set travels inside the link's #hash: deflate-compressed JSON in base64url.
// The hash never reaches a server, so sharing still needs no backend.
const toB64url = (bytes) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (str) => Uint8Array.from(atob(str.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function encodeSet(set) {
  const slim = {
    title: set.title,
    questions: set.questions.map(({ section, question, options, answer, explanation }) => ({ section, question, options, answer, explanation })),
  };
  return toB64url(await pipe(new TextEncoder().encode(JSON.stringify(slim)), new CompressionStream("deflate-raw")));
}

// Untrusted input from a link: decompress, parse, and validate exactly like an upload.
export async function decodeSet(code) {
  const json = new TextDecoder().decode(await pipe(fromB64url(code), new DecompressionStream("deflate-raw")));
  return validateSet(JSON.parse(json));
}
