import assert from 'node:assert/strict';
import test from 'node:test';
import {batasiLaju} from '../mcp/alat.mjs';

test('batasiLaju menahan akun yang membanjiri unggah lalu mengisi ulang token', () => {
  const awal = 1_000_000;
  for (let i = 0; i < 12; i++) batasiLaju(99123, 'unggah', awal);
  assert.throws(() => batasiLaju(99123, 'unggah', awal), /batas laju/);
  assert.doesNotThrow(() => batasiLaju(99123, 'unggah', awal + 5_000));
});

test('pesan batas laju menyebut detik, bukan milidetik', () => {
  const awal = 2_000_000;
  batasiLaju(99124, 'render', awal);
  batasiLaju(99124, 'render', awal);
  // render: 2 token per 10 menit → 1 token per 300 dtk
  assert.throws(() => batasiLaju(99124, 'render', awal), /dalam 300 dtk/);
  assert.throws(() => batasiLaju(99124, 'render', awal + 127_000), /dalam 173 dtk/);
});
