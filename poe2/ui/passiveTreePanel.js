// ============================================================================
// poe2/ui/passiveTreePanel.js — Interactive Star-Constellation Passive Tree ([P])
//   HTML5 Canvas with Pan (drag), Zoom (wheel), Animated Starlight Edges,
//   Minor/Notable/Keystone Rings, Click Allocate, Right-Click Refund
// ============================================================================

import { PASSIVE_NODES, canAllocateNode, canRefundNode } from '../data/passives.js';

export function createPassiveTreePanel(rootEl, { callbacks, tooltip, onClose }) {
  const panel = document.createElement('section');
  panel.className = 'poe-panel poe-passive-panel poe-hidden';
  panel.innerHTML = `
    <div class="poe-panel-header">
      <div class="poe-panel-title">✧ 星轨天赋树 · CONSTELLATION PASSIVE TREE <span style="font-size:11px;color:#9a9284">[P]</span></div>
      <button type="button" class="poe-close-btn" data-action="close" title="关闭 [P / Esc]">✕</button>
    </div>
    <div class="poe-passive-toolbar">
      <div class="poe-passive-points" data-ref="pointsText">可用天赋点: 0</div>
      <div style="display:flex;gap:8px;align-items:center;">
        <span style="color:#9a9284;font-size:11.5px;">左键加点 · 右键退点 · 拖动平移 · 滚轮缩放</span>
        <button type="button" class="poe-btn poe-btn-sm poe-btn-crimson" data-action="autoAllocate">一键加点</button>
        <button type="button" class="poe-btn poe-btn-sm" data-action="center">居中视角</button>
        <button type="button" class="poe-btn poe-btn-sm" data-action="zoomIn">+</button>
        <button type="button" class="poe-btn poe-btn-sm" data-action="zoomOut">-</button>
      </div>
    </div>
    <div class="poe-passive-canvas-wrap" data-ref="wrap">
      <canvas class="poe-passive-canvas" data-ref="canvas"></canvas>
      <div class="poe-passive-legend">
        <span style="color:#ffd874">●</span> 已点亮 &nbsp;|&nbsp;
        <span style="color:#7df2e6">○</span> 可连接加点 &nbsp;|&nbsp;
        <span style="color:#ff9b48">◈</span> 基石天赋 (Keystone) &nbsp;|&nbsp;
        <span style="color:#e6c068">◎</span> 核心天赋 (Notable)
      </div>
    </div>
  `;
  rootEl.appendChild(panel);

  const pointsText = panel.querySelector('[data-ref="pointsText"]');
  const wrap = panel.querySelector('[data-ref="wrap"]');
  const canvas = panel.querySelector('[data-ref="canvas"]');
  const ctx = canvas.getContext('2d');

  let open = false;
  let rafId = 0;
  let lastSnap = null;
  let nodes = [];
  let nodeById = new Map();
  let edges = [];
  let allocatedSet = new Set();
  let allocatableSet = new Set();
  let startNodeId = null;
  let availablePoints = 0;

  // Camera state (world coords in [-550, 550])
  let camX = 0;
  let camY = 0;
  let zoom = 0.72;
  let dragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragCamStartX = 0;
  let dragCamStartY = 0;
  let hoveredNode = null;

  // Procedural starfield background
  const stars = Array.from({ length: 130 }, (_, i) => ({
    x: ((Math.sin(i * 91.7) * 43758.5453) % 1 + 1) % 1,
    y: ((Math.sin(i * 47.3) * 19384.2317) % 1 + 1) % 1,
    r: 0.7 + (i % 3) * 0.55,
    phase: i * 0.73,
  }));

  function resizeCanvas() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function worldToScreen(wx, wy) {
    const w = wrap.clientWidth || 800;
    const h = wrap.clientHeight || 500;
    return {
      x: (wx - camX) * zoom + w * 0.5,
      y: (wy - camY) * zoom + h * 0.5,
    };
  }

  function screenToWorld(sx, sy) {
    const w = wrap.clientWidth || 800;
    const h = wrap.clientHeight || 500;
    return {
      x: (sx - w * 0.5) / zoom + camX,
      y: (sy - h * 0.5) / zoom + camY,
    };
  }

  function getNodeKind(node) {
    return node.type || node.kind || 'minor';
  }

  function nodeRadius(node) {
    const k = getNodeKind(node);
    if (k === 'keystone') return 26;
    if (k === 'notable') return 20;
    if (k === 'start') return 22;
    return 13;
  }

  function syncDataFromSnap(snap) {
    if (!snap) return;
    lastSnap = snap;
    const pt = snap.passiveTree || {};
    const list = (pt.nodes && pt.nodes.length ? pt.nodes : null)
      || (snap.passiveNodes && snap.passiveNodes.length ? snap.passiveNodes : null)
      || PASSIVE_NODES;
    if (list.length && list !== nodes) {
      nodes = list;
      nodeById = new Map();
      edges = [];
      const seen = new Set();
      for (const n of nodes) {
        nodeById.set(n.id, n);
      }
      for (const n of nodes) {
        const neighbors = n.edges || n.neighbors || n.connections || [];
        for (const targetId of neighbors) {
          const key = n.id < targetId ? `${n.id}|${targetId}` : `${targetId}|${n.id}`;
          if (!seen.has(key) && nodeById.has(targetId)) {
            seen.add(key);
            edges.push([n.id, targetId]);
          }
        }
      }
    }

    const alloc = pt.allocated || snap.allocatedPassives || [];
    allocatedSet = alloc instanceof Set ? alloc : new Set(alloc);
    startNodeId = pt.startNodeId || snap.player?.passiveStartNodeId || null;
    availablePoints = snap.player?.passivePoints ?? pt.availablePoints ?? 0;

    // Determine allocatable nodes using canonical BFS/adjacency rules
    allocatableSet = new Set();
    if (availablePoints > 0) {
      for (const n of nodes) {
        if (canAllocateNode(allocatedSet, n.id, startNodeId)) {
          allocatableSet.add(n.id);
        }
      }
    }

    pointsText.textContent = `可用天赋点: ${availablePoints}  (已点亮 ${allocatedSet.size} / ${nodes.length})`;
  }

  function findNodeAtScreen(sx, sy) {
    const { x: wx, y: wy } = screenToWorld(sx, sy);
    let best = null;
    let bestD2 = Infinity;
    for (const n of nodes) {
      const r = nodeRadius(n) + 8;
      const dx = wx - n.x;
      const dy = wy - n.y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= r * r && d2 < bestD2) {
        best = n;
        bestD2 = d2;
      }
    }
    return best;
  }

  function drawFrame(now) {
    if (!open) return;
    resizeCanvas();
    const w = wrap.clientWidth || 800;
    const h = wrap.clientHeight || 500;
    const t = now * 0.001;

    ctx.clearRect(0, 0, w, h);

    // Subtle concentric constellation rings
    const center = worldToScreen(0, 0);
    ctx.save();
    for (const rad of [140, 280, 420]) {
      ctx.beginPath();
      ctx.arc(center.x, center.y, rad * zoom, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(130, 114, 78, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // Twinkling starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
      ctx.fillStyle = `rgba(218, 224, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Edges
    for (let i = 0; i < edges.length; i++) {
      const [idA, idB] = edges[i];
      const a = nodeById.get(idA);
      const b = nodeById.get(idB);
      if (!a || !b) continue;
      const pa = worldToScreen(a.x, a.y);
      const pb = worldToScreen(b.x, b.y);
      const bothAlloc = allocatedSet.has(idA) && allocatedSet.has(idB);
      const halfAlloc = allocatedSet.has(idA) || allocatedSet.has(idB);

      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      if (bothAlloc) {
        ctx.strokeStyle = '#f2c86c';
        ctx.lineWidth = Math.max(2.2, 3.6 * zoom);
        ctx.shadowColor = 'rgba(246, 198, 92, 0.7)';
        ctx.shadowBlur = 10;
      } else if (halfAlloc && availablePoints > 0) {
        ctx.strokeStyle = 'rgba(116, 226, 214, 0.55)';
        ctx.lineWidth = Math.max(1.5, 2.3 * zoom);
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = 'rgba(102, 112, 138, 0.36)';
        ctx.lineWidth = Math.max(1, 1.6 * zoom);
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Animated starlight pulse along allocated edges
      if (bothAlloc) {
        const pulse = (t * 0.55 + i * 0.19) % 1;
        const px = pa.x + (pb.x - pa.x) * pulse;
        const py = pa.y + (pb.y - pa.y) * pulse;
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.5, 2.5 * zoom), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nKind = getNodeKind(n);
      const p = worldToScreen(n.x, n.y);
      const r = nodeRadius(n) * zoom;
      const isAlloc = allocatedSet.has(n.id);
      const isAvail = allocatableSet.has(n.id);
      const isHover = hoveredNode && hoveredNode.id === n.id;

      // Outer glow for allocated / available / keystone
      if (isAlloc || isAvail || isHover) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 5 * zoom, 0, Math.PI * 2);
        if (isHover) {
          ctx.fillStyle = 'rgba(255, 240, 185, 0.28)';
        } else if (isAlloc) {
          ctx.fillStyle = nKind === 'keystone' ? 'rgba(255, 148, 62, 0.28)' : 'rgba(242, 200, 96, 0.24)';
        } else {
          const pulse = 0.14 + 0.12 * Math.sin(t * 3.5);
          ctx.fillStyle = `rgba(98, 240, 224, ${pulse.toFixed(2)})`;
        }
        ctx.fill();
      }

      // Node Body
      ctx.beginPath();
      if (nKind === 'keystone') {
        for (let k = 0; k < 8; k++) {
          const ang = (Math.PI / 4) * k + Math.PI / 8;
          const vx = p.x + Math.cos(ang) * r;
          const vy = p.y + Math.sin(ang) * r;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      } else {
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      }

      if (isAlloc) {
        ctx.fillStyle = nKind === 'keystone' ? '#5c260d'
          : nKind === 'notable' ? '#3d2d12'
          : '#2b2416';
        ctx.strokeStyle = nKind === 'keystone' ? '#ff9d4c' : '#ffe188';
        ctx.lineWidth = Math.max(2, 2.8 * zoom);
      } else if (isAvail) {
        ctx.fillStyle = '#14242b';
        ctx.strokeStyle = '#6cf0e2';
        ctx.lineWidth = Math.max(1.6, 2.2 * zoom);
      } else {
        ctx.fillStyle = '#12151f';
        ctx.strokeStyle = nKind === 'keystone' ? '#7a5233' : (nKind === 'notable' ? '#685b3f' : '#404657');
        ctx.lineWidth = Math.max(1.2, 1.8 * zoom);
      }
      ctx.fill();
      ctx.stroke();

      // Inner emblem / short text
      ctx.fillStyle = isAlloc ? '#fff4d6' : (isAvail ? '#b8fff6' : '#969ba8');
      ctx.font = `700 ${Math.max(9, Math.round((nKind === 'minor' ? 10 : 12) * zoom))}px "Spectral", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const emblem = nKind === 'keystone' ? '◈'
        : nKind === 'start' ? '★'
        : (n.name ? n.name.slice(0, nKind === 'notable' ? 2 : 1) : '•');
      ctx.fillText(emblem, p.x, p.y);

      // Name label underneath Notable / Keystone / Start nodes when zoomed enough
      if ((nKind === 'keystone' || nKind === 'notable' || nKind === 'start' || isHover) && zoom >= 0.48) {
        ctx.font = `600 ${Math.max(10, Math.round(11.5 * zoom))}px "Source Sans 3", sans-serif`;
        ctx.fillStyle = isAlloc ? '#ffe59c' : (nKind === 'keystone' ? '#ffae6b' : '#c7c1b4');
        ctx.fillText(n.name || '', p.x, p.y + r + Math.max(10, 12 * zoom));
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  // ---- Mouse Interactions ----
  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragCamStartX = camX;
    dragCamStartY = camY;
    wrap.classList.add('dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!open) return;
    if (dragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 5) dragMoved = true;
      camX = dragCamStartX - dx / zoom;
      camY = dragCamStartY - dy / zoom;
      return;
    }

    const rect = canvas.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      if (hoveredNode) {
        hoveredNode = null;
        tooltip.hide();
      }
      return;
    }
    const node = findNodeAtScreen(e.clientX - rect.left, e.clientY - rect.top);
    hoveredNode = node;
    if (node) {
      const status = allocatedSet.has(node.id)
        ? (node.id === startNodeId
          ? '流放者初始起点（不可重置）'
          : (canRefundNode(allocatedSet, node.id, startNodeId) ? '已点亮 · 右键点击可退还此天赋点' : '已点亮 · 为外围节点必经路径，请先退还外围节点'))
        : (allocatableSet.has(node.id) ? '左键点击立即点亮此天赋！' : (availablePoints <= 0 ? '可用天赋点不足（升级获取）' : '需要先点亮相邻的星轨节点'));
      tooltip.showPassive(node, status, { x: e.clientX, y: e.clientY });
    } else {
      tooltip.hide();
    }
  });

  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('dragging');
  });

  canvas.addEventListener('click', (e) => {
    if (dragMoved) return;
    const rect = canvas.getBoundingClientRect();
    const node = findNodeAtScreen(e.clientX - rect.left, e.clientY - rect.top);
    if (!node) return;
    if (!allocatedSet.has(node.id)) {
      callbacks.onAllocatePassive?.(node.id);
    }
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const node = findNodeAtScreen(e.clientX - rect.left, e.clientY - rect.top);
    if (node && allocatedSet.has(node.id) && node.id !== startNodeId) {
      callbacks.onRefundPassive?.(node.id);
    }
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoom = Math.max(0.38, Math.min(1.65, zoom * factor));
  }, { passive: false });

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === 'close') onClose?.();
    else if (act === 'autoAllocate') callbacks.onAutoAllocatePassives?.();
    else if (act === 'center') { camX = 0; camY = 0; zoom = 0.72; }
    else if (act === 'zoomIn') zoom = Math.min(1.65, zoom * 1.18);
    else if (act === 'zoomOut') zoom = Math.max(0.38, zoom * 0.84);
  });

  return {
    show(snap) {
      open = true;
      if (snap) syncDataFromSnap(snap);
      panel.classList.remove('poe-hidden');
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    },
    hide() {
      open = false;
      cancelAnimationFrame(rafId);
      panel.classList.add('poe-hidden');
      hoveredNode = null;
      tooltip.hide();
    },
    isOpen: () => open,
    update(snap) {
      syncDataFromSnap(snap);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      panel.remove();
    },
  };
}
