import { COLS, CAPACITY, ROWS, layoutBag, canMove } from '../systems/bag.js';
import { RARITIES } from '../data/items.js';

function area(cell, w = 1, h = 1, cols = COLS) {
  return `${1 + Math.floor(cell / cols)} / ${1 + cell % cols} / span ${h} / span ${w}`;
}

export function itemGrid(inventory, layout, filter, stash = false, extraClasses = () => '', cols = COLS, rows = ROWS) {
  const capacity = cols * rows;
  const tiles = [], reserve = [];
  for (let cell = 0; cell < capacity; cell++) {
    if (layout.cells[cell] === -1) tiles.push(`<div class="gear-empty" style="grid-area:${area(cell, 1, 1, cols)}"></div>`);
  }
  for (const { index, cell, w, h } of layout.items) {
    const item = inventory[index];
    const prop = !item.slot || item.kind === 'prop' || item.kind === 'consumable';
    if (filter !== 'all' && filter !== (prop ? 'props' : 'equip')) continue;
    const pos = cell < 0 ? `auto / auto / span ${h} / span ${w}` : area(cell, w, h, cols);
    const rarity = RARITIES[item.rarity] || RARITIES.normal;
    const attr = stash ? 'stash' : 'inv';
    const icon = stash ? `data-stash-icon="${index}"` : `data-item-icon="inv:${index}"`;
    const html = `<div class="poe-dnf-cell rarity-${rarity.id} ${extraClasses(item, index)}"
      style="grid-area:${pos};--quality:${rarity.color}" data-${attr}-idx="${index}" draggable="true">
      <div class="poe-icon" ${icon}></div>
    </div>`;
    (cell < 0 ? reserve : tiles).push(html);
  }
  return `<div class="poe-dnf-bag-grid" data-grid>${tiles.join('')}</div>` +
    (reserve.length ? `<div class="gear-reserve">暂存 · 请先腾出空间</div><div class="poe-dnf-bag-grid">${reserve.join('')}</div>` : '');
}

// Shared drag state across Backpack and Stash panels
let activeDrag = null;

// Keep the grabbed square under the mouse, including for large weapons.
export function bindGridMoves(panel, getInventory, onMove, tooltip, onEnd, opts = {}) {
  const source = opts.source || 'inv';
  const cols = opts.cols || COLS;
  const rows = opts.rows || ROWS;
  const attr = source === 'stash' ? 'data-stash-idx' : 'data-inv-idx';

  function end() {
    if (!activeDrag) return;
    activeDrag.mark?.remove();
    const cb = activeDrag.onEnd;
    activeDrag = null;
    cb?.();
    onEnd?.();
  }

  panel.addEventListener('dragstart', e => {
    const el = e.target.closest(`[${attr}]`);
    if (!el) return;
    const index = Number(el.getAttribute(attr));
    const list = getInventory();
    const layout = layoutBag(list, false, cols, rows);
    const box = layout.items.find(b => b.index === index);
    if (!box) return;
    const rect = el.getBoundingClientRect();
    const mark = document.createElement('div');
    mark.className = 'gear-target';
    activeDrag = {
      source,
      index,
      box,
      mark,
      item: list[index],
      tabIdx: opts.getTabIdx?.() ?? 0,
      onEnd,
      dx: Math.floor((e.clientX - rect.left) * box.w / rect.width),
      dy: Math.floor((e.clientY - rect.top) * box.h / rect.height),
    };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${source}:${index}`);
    tooltip.hide();
  });

  function target(e) {
    if (!activeDrag) return -1;
    const grid = panel.querySelector('[data-grid]');
    if (!grid) return -1;
    const { box, dx, dy, mark } = activeDrag;
    const r = grid.getBoundingClientRect();
    const stepX = (r.width - 10) / cols;
    const stepY = (r.height - 10) / rows;
    const x = Math.floor((e.clientX - r.left - 5) / stepX) - dx;
    const y = Math.floor((e.clientY - r.top - 5) / stepY) - dy;
    if (x < 0 || y < 0 || x + box.w > cols || y + box.h > rows) {
      mark.remove();
      return -1;
    }
    const cell = y * cols + x;
    const layout = layoutBag(getInventory(), false, cols, rows);
    const checkBox = activeDrag.source === source ? box : { ...box, index: -1 };
    const valid = canMove(layout, checkBox, cell, cols, rows);
    mark.style.gridArea = area(cell, box.w, box.h, cols);
    mark.classList.toggle('blocked', !valid);
    if (!mark.parentNode) grid.append(mark);
    return valid ? cell : -1;
  }

  panel.addEventListener('dragover', e => {
    if (!activeDrag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = target(e) >= 0 ? 'move' : 'none';
  });

  panel.addEventListener('dragleave', e => {
    if (!activeDrag) return;
    if (!panel.contains(e.relatedTarget)) {
      activeDrag.mark?.remove();
    }
  });

  panel.addEventListener('drop', e => {
    if (!activeDrag) return;
    e.preventDefault();
    const cell = target(e);
    const snapDrag = activeDrag;
    end();
    if (cell < 0) return;
    if (snapDrag.source === source) {
      if (getInventory()[snapDrag.index] === snapDrag.item) onMove?.(snapDrag.index, cell);
    } else {
      opts.onCrossDrop?.(snapDrag, cell);
    }
  });

  panel.addEventListener('dragend', end);
}
