import { gearInfo } from '../data/gear.js';

export const COLS = 10;
export const ROWS = 12;
export const CAPACITY = COLS * ROWS;

// Keep the dense inventory indices used by save files, crafting and salvage.
// Reserve manual placements first. Overflow from old saves stays accessible.
function pack(inventory, compact, cols = COLS, rows = ROWS, filter = 'all') {
  const capacity = cols * rows;
  const cells = new Int32Array(capacity).fill(-1);
  const items = [];
  let used = 0;
  inventory.forEach((item, index) => {
    if (!item) return;
    if (filter !== 'all') {
      const prop = !item.slot || item.kind === 'prop' || item.kind === 'consumable';
      if (filter === 'equip' && prop) return;
      if (filter === 'props' && !prop) return;
    }
    const { gridW: w, gridH: h } = gearInfo(item);
    items.push({ index, w, h, cell: -1 });
    used += w * h;
  });
  if (compact) items.sort((a, b) => b.w - a.w || b.h - a.h);

  function place(box, cell) {
    const { w, h, index } = box;
    if (!Number.isInteger(cell) || cell < 0 || cell % cols + w > cols ||
        cell + (h - 1) * cols + w > capacity) return false;
    for (let r = cell; r < cell + h * cols; r += cols) {
      for (let x = r; x < r + w; x++) if (cells[x] !== -1) return false;
    }
    for (let r = cell; r < cell + h * cols; r += cols) cells.fill(index, r, r + w);
    box.cell = cell;
    return true;
  }

  if (!compact) for (const box of items) place(box, inventory[box.index].bagCell);
  const overflow = [];
  for (const box of items) {
    if (box.cell !== -1) continue;
    for (let cell = 0; cell < capacity; cell++) if (place(box, cell)) break;
    if (box.cell === -1) overflow.push(box);
  }
  return { cells, items, used, overflow };
}

export function layoutBag(inventory, sort = false, cols = COLS, rows = ROWS, filter = 'all') {
  const layout = pack(inventory, false, cols, rows, filter);
  if (!layout.overflow.length || (!sort && inventory.some(i => i?.bagCell != null))) return layout;
  const compact = pack(inventory, true, cols, rows, filter);
  return compact.overflow.length < layout.overflow.length ? compact : layout;
}

export function canStore(inventory, item, replaceIndex = inventory.length, cols = COLS, rows = ROWS) {
  const test = inventory.slice();
  test[replaceIndex] = { ...item, bagCell: inventory[replaceIndex]?.bagCell };
  return !layoutBag(test, false, cols, rows).overflow.length;
}

export function canMove({ cells }, box, cell, cols = COLS, rows = ROWS) {
  const capacity = cols * rows;
  if (!box || !Number.isInteger(cell) || cell < 0 || cell % cols + box.w > cols ||
      cell + (box.h - 1) * cols + box.w > capacity) return false;
  for (let y = 0; y < box.h; y++) {
    for (let x = 0; x < box.w; x++) {
      const owner = cells[cell + y * cols + x];
      if (owner !== -1 && owner !== box.index) return false;
    }
  }
  return true;
}

export function moveInBag(inventory, index, cell, cols = COLS, rows = ROWS) {
  const layout = layoutBag(inventory, false, cols, rows);
  const box = layout.items.find(b => b.index === index);
  if (!canMove(layout, box, cell, cols, rows)) return false;
  for (const b of layout.items) inventory[b.index].bagCell = b.index === index ? cell : b.cell;
  return true;
}
