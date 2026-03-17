/**
 * Patches the PostScript / family name embedded in TTF files to match
 * their filename (without extension).
 *
 * Why: fontello exports all ship with PostScript name "fontello".
 * iOS picks fonts by PostScript name, so loading multiple such fonts
 * causes conflicts — only the last registered one is accessible.
 *
 * Usage:
 *   npx tsx scripts/patchFontName.ts assets/fonts/brix/filled-icon-font.ttf
 *   npx tsx scripts/patchFontName.ts assets/fonts/brix/*.ttf
 *
 * The file is modified in-place. Make sure to commit originals first.
 */

import { readFileSync, writeFileSync } from 'fs';
import { basename, extname, resolve } from 'path';

function u32sum(buf: Buffer): number {
  let sum = 0;
  const len = Math.ceil(buf.length / 4) * 4;
  for (let i = 0; i < len; i += 4) {
    sum =
      (sum +
        (((buf[i] ?? 0) << 24) |
          ((buf[i + 1] ?? 0) << 16) |
          ((buf[i + 2] ?? 0) << 8) |
          (buf[i + 3] ?? 0))) >>>
      0;
  }
  return sum;
}

function patchFontName(input: Buffer, newName: string): Buffer {
  const numTables = input.readUInt16BE(4);

  type TDir = { tag: string; offset: number; length: number; dirBase: number };
  const dirs: TDir[] = [];
  for (let i = 0; i < numTables; i++) {
    const b = 12 + i * 16;
    dirs.push({
      tag: input.subarray(b, b + 4).toString('ascii'),
      offset: input.readUInt32BE(b + 8),
      length: input.readUInt32BE(b + 12),
      dirBase: b,
    });
  }

  const nameDir = dirs.find((d) => d.tag === 'name');
  if (!nameDir) return input;

  const ntBase = nameDir.offset;
  const count = input.readUInt16BE(ntBase + 2);
  const strAreaRel = input.readUInt16BE(ntBase + 4);

  type Rec = {
    platformID: number;
    encodingID: number;
    languageID: number;
    nameID: number;
    oldLen: number;
    oldOff: number;
  };
  const recs: Rec[] = [];
  for (let i = 0; i < count; i++) {
    const b = ntBase + 6 + i * 12;
    recs.push({
      platformID: input.readUInt16BE(b),
      encodingID: input.readUInt16BE(b + 2),
      languageID: input.readUInt16BE(b + 4),
      nameID: input.readUInt16BE(b + 6),
      oldLen: input.readUInt16BE(b + 8),
      oldOff: input.readUInt16BE(b + 10),
    });
  }

  // nameID 1 = Family, 4 = Full name, 6 = PostScript name (used by iOS)
  const PATCH_IDS = new Set([1, 4, 6]);
  const strBase = ntBase + strAreaRel;
  const newStrs: Buffer[] = [];
  const newOffs: number[] = [];
  let cursor = 0;

  for (const rec of recs) {
    newOffs.push(cursor);
    if (PATCH_IDS.has(rec.nameID)) {
      // Platform 3 (Windows) = UTF-16 BE, Platform 1 (Mac) = Latin-1
      const encoded =
        rec.platformID === 3
          ? Buffer.from(newName, 'utf16le').swap16()
          : Buffer.from(newName, 'latin1');
      newStrs.push(encoded);
      cursor += encoded.length;
    } else {
      const orig = Buffer.from(
        input.subarray(strBase + rec.oldOff, strBase + rec.oldOff + rec.oldLen)
      );
      newStrs.push(orig);
      cursor += rec.oldLen;
    }
  }

  const newStrAreaOff = 6 + count * 12;
  const hdr = Buffer.alloc(6);
  hdr.writeUInt16BE(0, 0);
  hdr.writeUInt16BE(count, 2);
  hdr.writeUInt16BE(newStrAreaOff, 4);

  const recsBuf = Buffer.alloc(count * 12);
  for (let i = 0; i < count; i++) {
    const rec = recs[i];
    const b = i * 12;
    recsBuf.writeUInt16BE(rec.platformID, b);
    recsBuf.writeUInt16BE(rec.encodingID, b + 2);
    recsBuf.writeUInt16BE(rec.languageID, b + 4);
    recsBuf.writeUInt16BE(rec.nameID, b + 6);
    recsBuf.writeUInt16BE(PATCH_IDS.has(rec.nameID) ? newStrs[i].length : rec.oldLen, b + 8);
    recsBuf.writeUInt16BE(newOffs[i], b + 10);
  }

  const rawNT = Buffer.concat([hdr, recsBuf, ...newStrs]);
  const newNT = Buffer.alloc(Math.ceil(rawNT.length / 4) * 4);
  rawNT.copy(newNT);

  const oldNTLen = Math.ceil(nameDir.length / 4) * 4;
  const delta = newNT.length - oldNTLen;

  const out = Buffer.concat([
    input.subarray(0, ntBase),
    newNT,
    input.subarray(ntBase + oldNTLen),
  ]);

  out.writeUInt32BE(u32sum(newNT), nameDir.dirBase + 4);
  out.writeUInt32BE(ntBase, nameDir.dirBase + 8);
  out.writeUInt32BE(rawNT.length, nameDir.dirBase + 12);

  if (delta !== 0) {
    for (const d of dirs) {
      if (d.tag !== 'name' && d.offset > ntBase) {
        out.writeUInt32BE(d.offset + delta, d.dirBase + 8);
      }
    }
  }

  const headDir = dirs.find((d) => d.tag === 'head');
  if (headDir) {
    const headOff = headDir.offset + (delta !== 0 && headDir.offset > ntBase ? delta : 0);
    out.writeUInt32BE(0, headOff + 8);
    out.writeUInt32BE((0xb1b0afba - u32sum(out)) >>> 0, headOff + 8);
  }

  return out;
}

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error('Usage: npx tsx scripts/patchFontName.ts <file.ttf> [file2.ttf ...]');
  process.exit(1);
}

for (const file of files) {
  const abs = resolve(file);
  const newName = basename(abs, extname(abs));
  const patched = patchFontName(readFileSync(abs), newName);
  writeFileSync(abs, patched);
  console.log(`✓ ${file}  →  PostScript name: "${newName}"`);
}
