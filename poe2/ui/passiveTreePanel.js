// ============================================================================
// poe2/ui/passiveTreePanel.js — Last Epoch-Inspired Obsidian Hex-Node Passive Tree ([P])
//   Full-canvas carved obsidian astrolabe, beveled chevron tracks, real skill
//   atlas icons inside hexagonal/circular sockets, 0/1 rank pills, pan & zoom
// ============================================================================

import { PASSIVE_NODES, canAllocateNode, canRefundNode } from '../data/passives.js';

function hashNodeIcon(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 40;
}

function traceHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const ang = (Math.PI / 3) * k - Math.PI / 2;
    const vx = cx + Math.cos(ang) * r;
    const vy = cy + Math.sin(ang) * r;
    if (k === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

export function createPassiveTreePanel(rootEl, { callbacks, tooltip, onClose }) {
  const panel = document.createElement('section');
  panel.className = 'poe-panel poe-passive-panel poe-hidden';
  panel.innerHTML = `
    <div class="poe-passive-canvas-wrap" data-ref="wrap">
      <canvas class="poe-passive-canvas" data-ref="canvas"></canvas>

      <!-- Top-Left Floating Ornate Info Card (No Top Specialization Bar) -->
      <div class="poe-pt-card">
        <div class="poe-pt-card-title" data-ref="treeTitle">星轨天赋</div>
        <div class="poe-pt-card-sub" data-ref="pointsText">可用天赋点: 0 · 已点亮 0 / 0</div>
        <div class="poe-pt-card-divider"></div>
        <div class="poe-pt-card-hint" data-ref="cardHint">左键点亮节点 · 右键退还点数 · 拖拽平移 · 滚轮缩放</div>
      </div>

      <!-- Top-Right Compact Floating Controls -->
      <div class="poe-pt-actions">
        <button type="button" class="poe-pt-btn poe-pt-btn-accent" data-action="autoAllocate">一键加点</button>
        <button type="button" class="poe-pt-btn" data-action="center">居中</button>
        <button type="button" class="poe-pt-btn poe-pt-btn-sq" data-action="zoomIn" title="放大">+</button>
        <button type="button" class="poe-pt-btn poe-pt-btn-sq" data-action="zoomOut" title="缩小">−</button>
        <button type="button" class="poe-pt-close" data-action="close" title="关闭 [P / Esc]">✕</button>
      </div>

      <div class="poe-passive-legend">
        <span style="color:#a5f3fc">⬡</span> 核心 / 基石 &nbsp;·&nbsp;
        <span style="color:#c4b5fd">●</span> 已点亮 &nbsp;·&nbsp;
        <span style="color:#67e8f9">○</span> 可连接加点
      </div>
    </div>
  `;
  rootEl.appendChild(panel);

  const treeTitleEl = panel.querySelector('[data-ref="treeTitle"]');
  const pointsText = panel.querySelector('[data-ref="pointsText"]');
  const cardHintEl = panel.querySelector('[data-ref="cardHint"]');
  const wrap = panel.querySelector('[data-ref="wrap"]');
  const canvas = panel.querySelector('[data-ref="canvas"]');
  const ctx = canvas.getContext('2d');

  // Preload 4x10 skill icon atlas for crisp painted icons inside hex/circle sockets
  const iconAtlas = new Image();
  let iconAtlasReady = false;
  iconAtlas.onload = () => { iconAtlasReady = true; };
  iconAtlas.src = './art/start/moves.webp';
  const ATLAS_COLS = 4;
  const ATLAS_TILE = 106;

  let open = false;
  let rafId = 0;
  let lastSnap = null;
  let nodes = [];
  let nodeById = new Map();
  let nodeIconMap = new Map();
  let edges = [];
  let allocatedSet = new Set();
  let allocatableSet = new Set();
  let startNodeId = null;
  let availablePoints = 0;

  // Camera state
  let camX = 0;
  let camY = 0;
  let zoom = 0.78;
  let dragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragCamStartX = 0;
  let dragCamStartY = 0;
  let hoveredNode = null;

  // Subtle floating dust motes
  const dust = Array.from({ length: 72 }, (_, i) => ({
    x: ((Math.sin(i * 91.7) * 43758.5453) % 1 + 1) % 1,
    y: ((Math.sin(i * 47.3) * 19384.2317) % 1 + 1) % 1,
    r: 0.8 + (i % 3) * 0.5,
    phase: i * 0.73,
    tint: i % 2 === 0 ? '165, 243, 252' : '167, 139, 250',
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

  function fitCamera() {
    const w = wrap.clientWidth || 900;
    const h = wrap.clientHeight || 800;
    if (!nodes.length) {
      camX = 0;
      camY = -40;
      zoom = 0.88;
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of nodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }
    const spanX = Math.max(200, (maxX - minX) + 140);
    const spanY = Math.max(200, (maxY - minY) + 165);
    camX = (minX + maxX) * 0.5;
    camY = (minY + maxY) * 0.5 + 8;
    zoom = Math.max(0.48, Math.min(1.18, Math.min((w - 36) / spanX, (h - 36) / spanY)));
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

  function isHexNode(node) {
    const k = getNodeKind(node);
    return node.id === 'hub_origin' || k === 'keystone' || k === 'notable' || k === 'start';
  }

  function nodeRadius(node) {
    if (node.id === 'hub_origin') return 34;
    const k = getNodeKind(node);
    if (k === 'keystone') return 28;
    if (k === 'start') return 25;
    if (k === 'notable') return 23;
    return 17;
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
      nodeIconMap = new Map();
      edges = [];
      const seen = new Set();
      for (const n of nodes) {
        nodeById.set(n.id, n);
        nodeIconMap.set(n.id, hashNodeIcon(n.id));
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

    allocatableSet = new Set();
    if (availablePoints > 0) {
      for (const n of nodes) {
        if (canAllocateNode(allocatedSet, n.id, startNodeId)) {
          allocatableSet.add(n.id);
        }
      }
    }

    const clsName = snap.player?.className || '';
    treeTitleEl.textContent = clsName ? `星轨天赋 · ${clsName}` : '星轨天赋';
    pointsText.textContent = `可用天赋点: ${availablePoints}  ·  已点亮 ${allocatedSet.size} / ${nodes.length}`;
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

  function drawCarvedBackdrop(w, h, t) {
    const center = worldToScreen(0, 0);
    ctx.save();
    // Etched arcane astrolabe rings around center hub
    ctx.translate(center.x, center.y);
    ctx.rotate(t * 0.012);
    const rings = [92, 168, 252, 345, 445];
    for (let i = 0; i < rings.length; i++) {
      const rad = rings[i] * zoom;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(124, 115, 176, 0.12)' : 'rgba(103, 232, 249, 0.07)';
      ctx.lineWidth = i === 1 ? 1.5 : 1;
      if (i % 2 === 1) ctx.setLineDash([4 * zoom, 8 * zoom]);
      else ctx.setLineDash([]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // 8 subtle radial carved lines
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI / 4) * k;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 58 * zoom, Math.sin(a) * 58 * zoom);
      ctx.lineTo(Math.cos(a) * 445 * zoom, Math.sin(a) * 445 * zoom);
      ctx.strokeStyle = 'rgba(116, 108, 168, 0.065)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    // Soft drifting starlight dust motes
    for (let i = 0; i < dust.length; i++) {
      const s = dust[i];
      const alpha = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.1 + s.phase));
      ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x * w, s.y * h, s.r * 1.8, s.r * 1.8);
    }
  }

  function drawBeveledEdge(pa, pb, bothAlloc, halfAlloc, t, idx) {
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    // 1. Dark carved outer track rail
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.strokeStyle = 'rgba(6, 5, 14, 0.9)';
    ctx.lineWidth = Math.max(4, 6.2 * zoom);
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. Inner metallic / energy conduit
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    if (bothAlloc) {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = Math.max(2, 3.2 * zoom);
    } else if (halfAlloc && availablePoints > 0) {
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.56)';
      ctx.lineWidth = Math.max(1.5, 2.3 * zoom);
    } else {
      ctx.strokeStyle = 'rgba(84, 78, 118, 0.48)';
      ctx.lineWidth = Math.max(1.2, 1.8 * zoom);
    }
    ctx.stroke();

    // 3. Directional chevron markers along track midpoint (Last Epoch style)
    if (len > 42 * zoom) {
      const ang = Math.atan2(dy, dx);
      const midX = (pa.x + pb.x) * 0.5;
      const midY = (pa.y + pb.y) * 0.5;
      const cs = Math.max(3, 4.5 * zoom);
      ctx.save();
      ctx.translate(midX, midY);
      ctx.rotate(ang);
      ctx.strokeStyle = bothAlloc
        ? '#e0f2fe'
        : (halfAlloc && availablePoints > 0 ? 'rgba(165, 243, 252, 0.8)' : 'rgba(130, 122, 174, 0.45)');
      ctx.lineWidth = Math.max(1, 1.4 * zoom);
      for (const off of [-cs * 1.1, 0, cs * 1.1]) {
        ctx.beginPath();
        ctx.moveTo(off - cs * 0.5, -cs * 0.6);
        ctx.lineTo(off + cs * 0.4, 0);
        ctx.lineTo(off - cs * 0.5, cs * 0.6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Traveling luminous prism pulse on allocated tracks
    if (bothAlloc) {
      const pulse = (t * 0.48 + idx * 0.17) % 1;
      const px = pa.x + dx * pulse;
      const py = pa.y + dy * pulse;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.8, 2.8 * zoom), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFrame(now) {
    if (!open) return;
    resizeCanvas();
    const w = wrap.clientWidth || 800;
    const h = wrap.clientHeight || 500;
    const t = now * 0.001;

    ctx.clearRect(0, 0, w, h);
    drawCarvedBackdrop(w, h, t);

    // Draw Edges (order outward from origin so chevrons point outward)
    for (let i = 0; i < edges.length; i++) {
      const [idA, idB] = edges[i];
      const a = nodeById.get(idA);
      const b = nodeById.get(idB);
      if (!a || !b) continue;
      const da = Math.hypot(a.x, a.y);
      const db = Math.hypot(b.x, b.y);
      const from = da <= db ? a : b;
      const to = da <= db ? b : a;
      const pa = worldToScreen(from.x, from.y);
      const pb = worldToScreen(to.x, to.y);
      const bothAlloc = allocatedSet.has(idA) && allocatedSet.has(idB);
      const halfAlloc = allocatedSet.has(idA) || allocatedSet.has(idB);
      drawBeveledEdge(pa, pb, bothAlloc, halfAlloc, t, i);
    }

    // Draw Nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nKind = getNodeKind(n);
      const hex = isHexNode(n);
      const p = worldToScreen(n.x, n.y);
      const r = nodeRadius(n) * zoom;
      const isAlloc = allocatedSet.has(n.id);
      const isAvail = allocatableSet.has(n.id);
      const isHover = hoveredNode && hoveredNode.id === n.id;

      // Outer halo for allocated / available / hovered nodes
      if (isAlloc || isAvail || isHover) {
        const haloR = r + 6.5 * zoom;
        if (hex) traceHexPath(ctx, p.x, p.y, haloR);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2); }
        if (isHover) {
          ctx.fillStyle = 'rgba(165, 243, 252, 0.28)';
        } else if (isAlloc) {
          ctx.fillStyle = nKind === 'keystone'
            ? 'rgba(192, 132, 252, 0.30)'
            : 'rgba(103, 232, 249, 0.24)';
        } else {
          const pulse = 0.14 + 0.12 * Math.sin(t * 3.2);
          ctx.fillStyle = `rgba(103, 232, 249, ${pulse.toFixed(2)})`;
        }
        ctx.fill();
      }

      // Socket dark outer bezel shadow
      if (hex) traceHexPath(ctx, p.x, p.y, r + 2.2 * zoom);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r + 2.2 * zoom, 0, Math.PI * 2); }
      ctx.fillStyle = '#07060e';
      ctx.fill();

      // Clipped socket interior + painted skill atlas icon
      ctx.save();
      if (hex) traceHexPath(ctx, p.x, p.y, r);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); }
      ctx.fillStyle = isAlloc ? '#1a1536' : '#0f0d1b';
      ctx.fill();
      ctx.clip();

      if (iconAtlasReady) {
        const tileIdx = nodeIconMap.get(n.id) ?? 0;
        const sx = (tileIdx % ATLAS_COLS) * ATLAS_TILE;
        const sy = Math.floor(tileIdx / ATLAS_COLS) * ATLAS_TILE;
        ctx.globalAlpha = isAlloc ? 1 : (isAvail ? 0.82 : 0.42);
        const pad = r * 1.04;
        ctx.drawImage(iconAtlas, sx, sy, ATLAS_TILE, ATLAS_TILE, p.x - pad, p.y - pad, pad * 2, pad * 2);
        ctx.globalAlpha = 1;
        if (!isAlloc && !isAvail) {
          ctx.fillStyle = 'rgba(8, 7, 16, 0.45)';
          ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        }
      } else {
        ctx.fillStyle = isAlloc ? '#e0f2fe' : '#9690b8';
        ctx.font = `700 ${Math.max(10, Math.round(12 * zoom))}px "Spectral", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.name ? n.name.slice(0, 1) : '✦', p.x, p.y);
      }
      ctx.restore();

      // Metallic Socket Frame Border
      if (hex) traceHexPath(ctx, p.x, p.y, r);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); }
      if (isAlloc) {
        ctx.strokeStyle = n.id === 'hub_origin'
          ? '#a5f3fc'
          : (nKind === 'keystone' ? '#e879f9' : '#c4b5fd');
        ctx.lineWidth = Math.max(2.2, 3.0 * zoom);
      } else if (isAvail) {
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = Math.max(1.8, 2.4 * zoom);
      } else {
        ctx.strokeStyle = hex ? '#645c8f' : '#4a446b';
        ctx.lineWidth = Math.max(1.4, 2.0 * zoom);
      }
      ctx.stroke();

      // Inner crisp hairline bezel on hex nodes
      if (hex && r > 14) {
        traceHexPath(ctx, p.x, p.y, r - 3 * zoom);
        ctx.strokeStyle = isAlloc ? 'rgba(224, 242, 254, 0.45)' : 'rgba(180, 172, 224, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Rank pill badge underneath every node (e.g. "1/1" or "0/1", Last Epoch style)
      if (zoom >= 0.42) {
        const rankText = isAlloc ? '1/1' : '0/1';
        const pillW = Math.max(22, 28 * zoom);
        const pillH = Math.max(12, 15 * zoom);
        const pillY = p.y + r + 2 * zoom;
        ctx.fillStyle = 'rgba(8, 7, 16, 0.9)';
        ctx.strokeStyle = isAlloc ? 'rgba(165, 243, 252, 0.65)' : 'rgba(104, 96, 148, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(p.x - pillW * 0.5, pillY, pillW, pillH, 3);
        } else {
          ctx.rect(p.x - pillW * 0.5, pillY, pillW, pillH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.font = `700 ${Math.max(9, Math.round(10.5 * zoom))}px "Source Sans 3", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isAlloc ? '#a5f3fc' : '#a8a2c8';
        ctx.fillText(rankText, p.x, pillY + pillH * 0.52);

        // Node name below pill for important or hovered nodes
        if ((n.id === 'hub_origin' || nKind === 'keystone' || nKind === 'notable' || nKind === 'start' || isHover) && zoom >= 0.52) {
          const nameY = pillY + pillH + Math.max(8, 10 * zoom);
          ctx.font = `600 ${Math.max(10, Math.round(11.5 * zoom))}px "Source Sans 3", sans-serif`;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.fillText(n.name || '', p.x, nameY + 1);
          ctx.fillStyle = isAlloc ? '#f0eeff' : (isHover ? '#a5f3fc' : '#bcb6da');
          ctx.fillText(n.name || '', p.x, nameY);
        }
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
        cardHintEl.textContent = '左键点亮节点 · 右键退还点数 · 拖拽平移 · 滚轮缩放';
        tooltip.hide();
      }
      return;
    }
    const node = findNodeAtScreen(e.clientX - rect.left, e.clientY - rect.top);
    hoveredNode = node;
    if (node) {
      cardHintEl.textContent = `${node.name}：${node.desc || ''}`;
      const status = allocatedSet.has(node.id)
        ? (node.id === startNodeId
          ? '流放者初始起点（不可重置）'
          : (canRefundNode(allocatedSet, node.id, startNodeId) ? '已点亮 · 右键点击可退还此天赋点' : '已点亮 · 为外围节点必经路径，请先退还外围节点'))
        : (allocatableSet.has(node.id) ? '左键点击立即点亮此天赋！' : (availablePoints <= 0 ? '可用天赋点不足（升级获取）' : '需要先点亮相邻的星轨节点'));
      tooltip.showPassive(node, status, { x: e.clientX, y: e.clientY });
    } else {
      cardHintEl.textContent = '左键点亮节点 · 右键退还点数 · 拖拽平移 · 滚轮缩放';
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
    zoom = Math.max(0.42, Math.min(1.65, zoom * factor));
  }, { passive: false });

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === 'close') onClose?.();
    else if (act === 'autoAllocate') callbacks.onAutoAllocatePassives?.();
    else if (act === 'center') fitCamera();
    else if (act === 'zoomIn') zoom = Math.min(1.65, zoom * 1.18);
    else if (act === 'zoomOut') zoom = Math.max(0.42, zoom * 0.84);
  });

  return {
    show(snap) {
      open = true;
      if (snap) syncDataFromSnap(snap);
      panel.classList.remove('poe-hidden');
      fitCamera();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    },
    hide() {
      open = false;
      hoveredNode = null;
      cancelAnimationFrame(rafId);
      panel.classList.add('poe-hidden');
      tooltip.hide();
    },
    isOpen: () => open,
    update(snap) {
      if (snap) syncDataFromSnap(snap);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      panel.remove();
    },
  };
}
