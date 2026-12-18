import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  balancedColumns,
  column,
  LOBBY_WIDTH,
  marginContents,
  READING_WIDTH,
  screens,
  scrollTarget,
  sectionId,
  showsContents,
  sortSections,
  tileColumns,
} from '../src/lib/pagelayout.ts';

test('contents appear only with three or more sections', () => {
  assert.equal(showsContents(0), false);
  assert.equal(showsContents(2), false);
  assert.equal(showsContents(3), true);
  assert.equal(showsContents(9), true);
});

test('sections keep page order, whatever order they register in', () => {
  const list = [{ order: 5, id: 'c' }, { order: 1, id: 'a' }, { order: 3, id: 'b' }];
  assert.deepEqual(sortSections(list).map((s) => s.id), ['a', 'b', 'c']);
  assert.equal(list[0].id, 'c', 'does not change the original list');
});

test('section ids are stable slugs', () => {
  assert.equal(sectionId('When... then... plans'), 'when-then-plans');
  assert.equal(sectionId('Today’s workout'), 'todays-workout');
  assert.equal(sectionId('  Look and feel '), 'look-and-feel');
});

test('scrolling to a section uses its measured position on screen', () => {
  // Scrolled 400 down, the section sits 300 below the top of the viewport: go to 700, less the margin.
  assert.equal(scrollTarget(400, 360, 60, 12), 688);
  // A section above the viewport scrolls back up, never past the top.
  assert.equal(scrollTarget(100, -500, 0), 0);
});

test('door tiles: four on a phone, more on wide screens, fewer with very large text', () => {
  assert.equal(tileColumns(357), 4);
  assert.equal(tileColumns(357, 1, 3), 3);
  assert.equal(tileColumns(320), 3);
  assert.equal(tileColumns(1000), 6);
  assert.equal(tileColumns(357, 1.4), 3);
  assert.equal(tileColumns(357, 2), 2);
  assert.ok(tileColumns(1000, 2) >= 2);
});

test('door tiles never leave one alone on the last row', () => {
  assert.equal(balancedColumns(4, 3), 2);
  assert.equal(balancedColumns(4, 4), 4);
  assert.equal(balancedColumns(4, 6), 4);
  assert.equal(balancedColumns(5, 4), 3);
  assert.equal(balancedColumns(6, 4), 3);
  assert.equal(balancedColumns(7, 3), 3);
});

test('rows bleed to the screen edges beyond the column', () => {
  assert.deepEqual(column(393, LOBBY_WIDTH, 18), { width: 357, bleed: 18 });
  const ipad = column(1180, LOBBY_WIDTH, 18);
  assert.equal(ipad.width, 1000);
  assert.equal(ipad.bleed, 90);
});

test('margin contents only on wide screens with room beside the reading column', () => {
  assert.equal(marginContents(393), null);
  assert.equal(marginContents(820), null);
  assert.equal(marginContents(1024), null);
  const wide = marginContents(1180, READING_WIDTH);
  assert.ok(wide);
  assert.ok(wide.left >= 0 && wide.left + wide.width <= (1180 - READING_WIDTH) / 2, 'stays clear of the text');
  assert.equal(marginContents(1180, LOBBY_WIDTH), null, 'lobbies fill the width instead');
});

test('page height in screens', () => {
  assert.equal(screens(6775, 852), 8);
  assert.equal(screens(2680, 852), 3.1);
});
