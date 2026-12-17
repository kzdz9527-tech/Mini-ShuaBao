import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { gearUrl } from '../data/gear.js';
import { EQUIPMENT_SLOTS } from '../data/items.js';
import { gearShowcase, generateItem, makeEquipmentDrop } from '../systems/loot.js';
import { canStore, layoutBag, moveInBag } from '../systems/bag.js';

const axe = () => generateItem({ baseId: 'wpn_titan_greataxe' });
const ring = () => generateItem({ baseId: 'ring_ruby_band' });

test('all 24 illustrations resolve to equippable drops with quality beams', () => {
  const items = gearShowcase();
  assert.equal(items.length, 24);
  assert.equal(new Set(items.map(i => i.iconIndex)).size, 24);
  for (const item of items) {
    assert.ok(existsSync(new URL('../../' + gearUrl(item.iconIndex), import.meta.url)));
    assert.ok(EQUIPMENT_SLOTS.includes(item.slot));
    const drop = makeEquipmentDrop(item);
    assert.ok(drop.beamColor && drop.beamTier > 0);
  }
  const layout = layoutBag(items);
  assert.equal(layout.used, 104);
  assert.equal(layout.overflow.length, 0);
  for (const { index, w, h } of layout.items) {
    assert.equal(layout.cells.filter(n => n === index).length, w * h);
  }
});

test('manual positions survive serialization and cannot overlap or wrap', () => {
  const items = [axe(), ring()];
  assert.equal(moveInBag(items, 0, 9), false);
  assert.equal(moveInBag(items, 0, 2), false);
  assert.equal(moveInBag(items, 0, 88), true);
  assert.equal(moveInBag(items, 1, 119), false);
  const loaded = JSON.parse(JSON.stringify(items));
  assert.equal(layoutBag(loaded).cells[119], 0);
  assert.equal(layoutBag(loaded).cells[2], 1);
});

test('reject fragmented space and unsafe swaps without consuming items', () => {
  const grid = Array.from({ length: 60 }, (_, i) => ({ ...ring(), bagCell: 2 * i }));
  assert.ok(canStore(grid, ring()));
  assert.ok(!canStore(grid, axe()));
  const full = Array.from({ length: 120 }, ring);
  assert.ok(!canStore(full, axe(), 1));
  assert.ok(canStore(full, ring(), 1));
  assert.equal(full.length, 120);
});

test('overflow from legacy saves keeps its original indices', () => {
  const old = Array.from({ length: 18 }, axe);
  const layout = layoutBag(old);
  assert.equal(layout.overflow.length, 3);
  assert.deepEqual(layout.overflow.map(x => x.index), [15, 16, 17]);
  assert.ok(!canStore(old, ring()));
  old.splice(0, 3);
  assert.equal(layoutBag(old).overflow.length, 0);
});
