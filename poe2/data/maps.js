// ============================================================================
// poe2/data/maps.js — Selectable Battlefield Maps (index & index2)
// ============================================================================

export const GAME_MAPS = [
  {
    id: 'index',
    name: '星穹古道 · Index',
    badge: '经典地图',
    subtitle: '三线推进 · 经典裂谷战场',
    accentColor: '#60a5fa',
    preview: './art/surface/sward.webp',
    spawnPos: { x: 700, z: 3175 },
    spawnFacing: -Math.PI * 0.25,
    tags: ['左下出生点', '上中下三路刷怪', '经典双坑首领'],
    desc: '经典星穹战场布局：从西南营地出发，沿上、中、下三路与河道逐波推进清怪，适合稳健刷宝与测试流派。',
    atmosphere: null, // Uses active Waystone biome atmosphere directly
  },
  {
    id: 'index2',
    name: '烬醒古港 · Index2',
    badge: '新大地图',
    subtitle: '超巨型扩展地图 (3倍面积) · 55+ 刷怪点 · 三首领',
    accentColor: '#f472b6',
    preview: './art/surface/caldera.webp',
    spawnPos: { x: 504, z: 2592 },
    spawnFacing: 0,
    tags: ['超大实景地图', '55+ 高密刷怪点', '5 圣坛全开 · 三首领'],
    desc: '接入全新 Index2（烬醒古港 / 烬冠大教堂 / 断冠要塞）超大 3D 战场，复用现有魔物模型并在营地、古港、大教堂、坍坑与要塞全面布置高密度刷新点、5 座圣坛与 3 位首领。',
    atmosphere: {
      fogColor: '#102834',
      fogDensity: 0.0026,
      sunTint: '#ffebc2',
      ambientTint: '#a8c2e8',
    },
  },
];

export const MAP_BY_ID = Object.fromEntries(GAME_MAPS.map((m) => [m.id, m]));

export function getMapById(id) {
  return MAP_BY_ID[id] || GAME_MAPS[0];
}
