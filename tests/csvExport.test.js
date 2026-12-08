import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCallHistoryCsv, escapeCsvCell } from '../src/utils/csvExport.js';

test('escapeCsvCell handles commas, quotes, newlines, and formula prefixes', () => {
  assert.equal(escapeCsvCell('Hello, world'), '"Hello, world"');
  assert.equal(escapeCsvCell('Said "Call back"'), '"Said ""Call back"""');
  assert.equal(escapeCsvCell('Line 1\nLine 2'), '"Line 1\nLine 2"');
  assert.equal(escapeCsvCell('=SUM(A1:A2)', true), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('+cmd', true), "'+cmd");
});

test('buildCallHistoryCsv outputs RFC 4180 CSV with expected columns and rows', () => {
  const csv = buildCallHistoryCsv([
    {
      number: '+91 98765 43210',
      callingStatus: 'completed',
      outcome: 'Interested',
      updatedAt: '2026-12-02T10:30:00.000Z',
      notes: 'Follow up at 5 PM, send details',
    },
    {
      number: '8123456789',
      callingStatus: 'skipped',
      outcome: '',
      updatedAt: '2026-12-02T10:35:00.000Z',
      notes: '',
    },
  ]);

  const lines = csv.split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(
    lines[0],
    'Serial No,Customer Number,Call Status,Call Outcome,Updated At,Notes'
  );
  assert.match(lines[1], /^1,9876543210,completed,Interested,/);
  assert.match(lines[1], /"Follow up at 5 PM, send details"$/);
  assert.match(lines[2], /^2,8123456789,skipped,No Outcome,/);
});
