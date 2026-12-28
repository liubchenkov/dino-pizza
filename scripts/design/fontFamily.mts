import { brotliCompressSync, brotliDecompressSync } from "node:zlib";

const HEADER_SIZE = 48;
const FILE_LENGTH_OFFSET = 8;
const TABLE_COUNT_OFFSET = 12;
const COMPRESSED_SIZE_OFFSET = 20;
const CUSTOM_TAG = 63;
const NAME_TAG = 5;
const GLYPH_TAGS = [10, 11];
const UNTRANSFORMED_GLYPHS = 3;
const NAME_RECORD_SIZE = 12;
const FAMILY_NAME_ID = 1;
const MACINTOSH_PLATFORM = 1;

function readDirectory(bytes: Buffer): {
  dataStart: number;
  nameStart: number;
} {
  let cursor = HEADER_SIZE;
  let tableStart = 0;
  let nameStart = -1;
  const readLength = () => {
    let value = 0;
    let byte = 0x80;
    while (byte & 0x80) {
      byte = bytes.readUInt8(cursor);
      cursor += 1;
      value = value * 128 + (byte & 0x7f);
    }
    return value;
  };
  for (
    let count = bytes.readUInt16BE(TABLE_COUNT_OFFSET);
    count > 0;
    count -= 1
  ) {
    const flags = bytes.readUInt8(cursor);
    const tag = flags & CUSTOM_TAG;
    const transform = flags >> 6;
    cursor += tag === CUSTOM_TAG ? 5 : 1;
    let length = readLength();
    const isTransformed = GLYPH_TAGS.includes(tag)
      ? transform !== UNTRANSFORMED_GLYPHS
      : transform !== 0;
    if (isTransformed) {
      length = readLength();
    }
    if (tag === NAME_TAG) {
      nameStart = tableStart;
    }
    tableStart += length;
  }
  return { dataStart: cursor, nameStart };
}

export function shortenFontFamily(source: Buffer, family: string): Buffer {
  const { dataStart, nameStart } = readDirectory(source);
  const compressedSize = source.readUInt32BE(COMPRESSED_SIZE_OFFSET);
  const tables = brotliDecompressSync(
    source.subarray(dataStart, dataStart + compressedSize),
  );
  if (nameStart < 0) {
    throw new Error(`The ${family} font has no name table`);
  }
  const recordCount = tables.readUInt16BE(nameStart + 2);
  const stringStart = nameStart + tables.readUInt16BE(nameStart + 4);
  for (let index = 0; index < recordCount; index += 1) {
    const record = nameStart + 6 + index * NAME_RECORD_SIZE;
    if (tables.readUInt16BE(record + 6) !== FAMILY_NAME_ID) {
      continue;
    }
    const isMacintosh = tables.readUInt16BE(record) === MACINTOSH_PLATFORM;
    const expected = Buffer.from(family, isMacintosh ? "latin1" : "utf16le");
    if (!isMacintosh) {
      expected.swap16();
    }
    const start = stringStart + tables.readUInt16BE(record + 10);
    const current = tables.subarray(start, start + expected.length);
    if (!current.equals(expected)) {
      throw new Error(`The font family does not start with "${family}"`);
    }
    tables.writeUInt16BE(expected.length, record + 8);
  }
  const compressed = brotliCompressSync(tables);
  const padding = Buffer.alloc((4 - ((dataStart + compressed.length) % 4)) % 4);
  const result = Buffer.concat([
    source.subarray(0, dataStart),
    compressed,
    padding,
  ]);
  result.writeUInt32BE(result.length, FILE_LENGTH_OFFSET);
  result.writeUInt32BE(compressed.length, COMPRESSED_SIZE_OFFSET);
  return result;
}
