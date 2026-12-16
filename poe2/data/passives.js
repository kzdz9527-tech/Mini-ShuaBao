// Path of Starglade (星穹流放) — Constellation Passive Skill Tree (~46 interconnected nodes)
// Coordinate space: x, y in [-500, 500], centered on hub_origin (0, 0).

const RAW_NODES = [
  // === CENTER HUB ===
  {
    id: 'hub_origin',
    name: '星穹之心',
    type: 'notable',
    x: 0,
    y: 0,
    color: '#fbbf24',
    desc: '四位流放者命运交汇的星枢。全属性 +10，最大生命 +25，全域伤害 +10%。',
    stats: { allAttributes: 10, maxLife: 25, increasedDamage: 10 },
    edges: ['start_vesk', 'start_sola', 'start_kiri', 'start_nix'],
  },

  // === 4 CLASS STARTING NODES ===
  {
    id: 'start_vesk',
    name: '泰坦起点·战魂觉醒',
    type: 'start',
    classId: 'vesk',
    x: -135,
    y: 0,
    color: '#e86a33',
    desc: '泰坦战士天赋起点。力量 +12，最大生命 +35，近战伤害 +12%。',
    stats: { str: 12, maxLife: 35, increasedMeleeDamage: 12 },
    edges: ['hub_origin', 'v_str1', 'v_life1', 'v_arm1', 'br_vn_1', 'br_sv_1'],
  },
  {
    id: 'start_sola',
    name: '元素起点·星焰启明',
    type: 'start',
    classId: 'sola',
    x: 0,
    y: -135,
    color: '#38bdf8',
    desc: '星穹元素使天赋起点。智慧 +12，最大能量护盾 +30，法术伤害 +12%。',
    stats: { int: 12, maxEs: 30, increasedSpellDamage: 12 },
    edges: ['hub_origin', 's_ele1', 's_es1', 's_cast1', 'br_sv_1', 'br_sk_1'],
  },
  {
    id: 'start_kiri',
    name: '霜翎起点·雪境之眼',
    type: 'start',
    classId: 'kiri',
    x: 135,
    y: 0,
    color: '#77e6ff',
    desc: '霜翎射手天赋起点。敏捷 +12，移动速度 +6%，投射物伤害 +12%。',
    stats: { dex: 12, moveSpeedPct: 6, increasedProjectileDamage: 12 },
    edges: ['hub_origin', 'k_proj1', 'k_crit1', 'k_eva1', 'br_sk_1', 'br_kn_1'],
  },
  {
    id: 'start_nix',
    name: '唤灵起点·虚空低语',
    type: 'start',
    classId: 'nix',
    x: 0,
    y: 135,
    color: '#c084fc',
    desc: '暗影唤灵师天赋起点。智慧 +12，最大生命 +20，混沌与召唤伤害 +12%。',
    stats: { int: 12, maxLife: 20, increasedChaosDamage: 12, increasedMinionDamage: 12 },
    edges: ['hub_origin', 'n_chaos1', 'n_min1', 'n_es1', 'br_vn_1', 'br_kn_1'],
  },

  // === CROSS-BRANCH CONSTELLATION BRIDGES (4 diagonals) ===
  {
    id: 'br_sv_1',
    name: '炽钢星桥',
    type: 'minor',
    x: -145,
    y: -145,
    color: '#f59e0b',
    desc: '火焰伤害 +14%，护甲 +45，最大生命 +22。',
    stats: { increasedFireDamage: 14, armour: 45, maxLife: 22 },
    edges: ['start_vesk', 'start_sola', 'v_str2', 's_ele2'],
  },
  {
    id: 'br_sk_1',
    name: '雷风星桥',
    type: 'minor',
    x: 145,
    y: -145,
    color: '#22d3ee',
    desc: '闪电伤害 +14%，暴击率 +4%，攻击与施法速度 +6%。',
    stats: { increasedLightningDamage: 14, critChance: 4, attackSpeedPct: 6, castSpeedPct: 6 },
    edges: ['start_sola', 'start_kiri', 's_cast2', 'k_crit2'],
  },
  {
    id: 'br_kn_1',
    name: '影猎星桥',
    type: 'minor',
    x: 145,
    y: 145,
    color: '#a855f7',
    desc: '混沌抗性 +12%，闪避 +50，生命与魔力偷取 +1.5%。',
    stats: { chaosRes: 12, evasion: 50, leechLife: 1.5, leechMana: 1.5 },
    edges: ['start_kiri', 'start_nix', 'k_eva2', 'n_es2'],
  },
  {
    id: 'br_vn_1',
    name: '血誓星桥',
    type: 'minor',
    x: -145,
    y: 145,
    color: '#f43f5e',
    desc: '最大生命 +36，每秒生命回复 +6，全域伤害 +10%。',
    stats: { maxLife: 36, lifeRegen: 6, increasedDamage: 10 },
    edges: ['start_vesk', 'start_nix', 'v_life2', 'n_chaos2'],
  },

  // === WEST BRANCH: TITAN WARRIOR (Vesk) ===
  {
    id: 'v_str1',
    name: '巨力筋骨',
    type: 'minor',
    x: -235,
    y: -60,
    color: '#e86a33',
    desc: '力量 +15，物理伤害 +14%。',
    stats: { str: 15, increasedPhysDamage: 14 },
    edges: ['start_vesk', 'v_str2', 'v_not_titan'],
  },
  {
    id: 'v_str2',
    name: '碎岩重锤',
    type: 'minor',
    x: -285,
    y: -140,
    color: '#e86a33',
    desc: '近战伤害 +16%，重度晕眩蓄积 +18%。',
    stats: { increasedMeleeDamage: 16, stunBuildupPct: 18 },
    edges: ['v_str1', 'br_sv_1', 'v_not_titan'],
  },
  {
    id: 'v_not_titan',
    name: '泰坦震裂',
    type: 'notable',
    x: -365,
    y: -85,
    color: '#fbbf24',
    desc: '核心天赋：物理与近战伤害 +28%，技能范围 +18%，重度晕眩蓄积 +30%。',
    stats: { increasedPhysDamage: 28, increasedMeleeDamage: 18, aoeRadiusPct: 18, stunBuildupPct: 30 },
    edges: ['v_str1', 'v_str2', 'v_arm2', 'ks_rt'],
  },
  {
    id: 'v_arm1',
    name: '星钢壁垒',
    type: 'minor',
    x: -240,
    y: 0,
    color: '#f59e0b',
    desc: '护甲 +75，全元素抗性 +8%。',
    stats: { armour: 75, allRes: 8 },
    edges: ['start_vesk', 'v_arm2'],
  },
  {
    id: 'v_arm2',
    name: '不屈铁躯',
    type: 'notable',
    x: -340,
    y: 15,
    color: '#fbbf24',
    desc: '核心天赋：最大生命 +75，护甲 +140，全元素抗性 +14%。',
    stats: { maxLife: 75, armour: 140, allRes: 14 },
    edges: ['v_arm1', 'v_not_titan', 'v_not_blood', 'ks_rt'],
  },
  {
    id: 'v_life1',
    name: '狂战血脉',
    type: 'minor',
    x: -235,
    y: 65,
    color: '#ef4444',
    desc: '最大生命 +42，攻击速度 +8%。',
    stats: { maxLife: 42, attackSpeedPct: 8 },
    edges: ['start_vesk', 'v_life2', 'v_not_blood'],
  },
  {
    id: 'v_life2',
    name: '嗜血战意',
    type: 'minor',
    x: -265,
    y: 145,
    color: '#ef4444',
    desc: '生命偷取 +2.5%，最大生命 +38。',
    stats: { leechLife: 2.5, maxLife: 38 },
    edges: ['v_life1', 'br_vn_1', 'v_not_blood'],
  },
  {
    id: 'v_not_blood',
    name: '不灭狂王',
    type: 'notable',
    x: -355,
    y: 120,
    color: '#fbbf24',
    desc: '核心天赋：最大生命 +100，每秒生命回复 +14，攻击速度 +12%，物理点伤 +14。',
    stats: { maxLife: 100, lifeRegen: 14, attackSpeedPct: 12, flatAttackDamage: 14 },
    edges: ['v_life1', 'v_life2', 'v_arm2', 'n_not_plague'],
  },

  // === NORTH BRANCH: STORM SORCERESS (Sola) ===
  {
    id: 's_ele1',
    name: '炽焰星核',
    type: 'minor',
    x: -70,
    y: -235,
    color: '#f97316',
    desc: '元素伤害 +16%，火焰伤害 +10%。',
    stats: { increasedElementalDamage: 16, increasedFireDamage: 10 },
    edges: ['start_sola', 's_ele2', 's_not_cataclysm'],
  },
  {
    id: 's_ele2',
    name: '星陨扩域',
    type: 'minor',
    x: -145,
    y: -275,
    color: '#f97316',
    desc: '法术伤害 +15%，技能效果范围 +14%。',
    stats: { increasedSpellDamage: 15, aoeRadiusPct: 14 },
    edges: ['s_ele1', 'br_sv_1', 's_not_cataclysm'],
  },
  {
    id: 's_not_cataclysm',
    name: '元素灾厄',
    type: 'notable',
    x: -115,
    y: -365,
    color: '#fbbf24',
    desc: '核心天赋：元素伤害 +32%，法术点伤 +18，技能范围 +16%。',
    stats: { increasedElementalDamage: 32, flatSpellDamage: 18, aoeRadiusPct: 16 },
    edges: ['s_ele1', 's_ele2', 's_es2', 'ks_eo'],
  },
  {
    id: 's_es1',
    name: '星穹圣盾',
    type: 'minor',
    x: 0,
    y: -245,
    color: '#38bdf8',
    desc: '最大能量护盾 +45，智慧 +12。',
    stats: { maxEs: 45, int: 12 },
    edges: ['start_sola', 's_es2'],
  },
  {
    id: 's_es2',
    name: '秘法结界',
    type: 'notable',
    x: 0,
    y: -345,
    color: '#fbbf24',
    desc: '核心天赋：最大能量护盾 +95，最大魔力 +60，全元素抗性 +12%。',
    stats: { maxEs: 95, maxMana: 60, allRes: 12 },
    edges: ['s_es1', 's_not_cataclysm', 's_not_storm', 'ks_eo'],
  },
  {
    id: 's_cast1',
    name: '奥术涌流',
    type: 'minor',
    x: 70,
    y: -235,
    color: '#60a5fa',
    desc: '施法速度 +10%，每秒魔力回复 +5。',
    stats: { castSpeedPct: 10, manaRegen: 5 },
    edges: ['start_sola', 's_cast2', 's_not_storm'],
  },
  {
    id: 's_cast2',
    name: '雷霆织法',
    type: 'minor',
    x: 145,
    y: -275,
    color: '#facc15',
    desc: '闪电与冰冷伤害 +16%，暴击率 +5%。',
    stats: { increasedLightningDamage: 16, increasedColdDamage: 16, critChance: 5 },
    edges: ['s_cast1', 'br_sk_1', 's_not_storm'],
  },
  {
    id: 's_not_storm',
    name: '风暴织者',
    type: 'notable',
    x: 125,
    y: -365,
    color: '#fbbf24',
    desc: '核心天赋：施法速度 +18%，冷却回复 +16%，法术伤害 +28%，魔力回复 +10。',
    stats: { castSpeedPct: 18, cooldownRecoveryPct: 16, increasedSpellDamage: 28, manaRegen: 10 },
    edges: ['s_cast1', 's_cast2', 's_es2', 'ks_ci'],
  },

  // === EAST BRANCH: DEADEYE RANGER (Kiri) ===
  {
    id: 'k_crit1',
    name: '精准狙杀',
    type: 'minor',
    x: 235,
    y: -65,
    color: '#4ade80',
    desc: '暴击率 +6%，暴击伤害倍率 +18%。',
    stats: { critChance: 6, critMulti: 18 },
    edges: ['start_kiri', 'k_crit2', 'k_not_deadeye'],
  },
  {
    id: 'k_crit2',
    name: '穿云裂空',
    type: 'minor',
    x: 275,
    y: -145,
    color: '#4ade80',
    desc: '投射物伤害 +18%，攻击速度 +9%。',
    stats: { increasedProjectileDamage: 18, attackSpeedPct: 9 },
    edges: ['k_crit1', 'br_sk_1', 'k_not_deadeye'],
  },
  {
    id: 'k_not_deadeye',
    name: '神射天眼',
    type: 'notable',
    x: 360,
    y: -95,
    color: '#fbbf24',
    desc: '核心天赋：投射物数量 +1，暴击率 +10%，暴击伤害倍率 +35%。',
    stats: { extraProjectiles: 1, critChance: 10, critMulti: 35 },
    edges: ['k_crit1', 'k_crit2', 'k_proj2', 'ks_ci'],
  },
  {
    id: 'k_proj1',
    name: '疾风箭矢',
    type: 'minor',
    x: 245,
    y: 0,
    color: '#22d3ee',
    desc: '攻击速度 +10%，移动速度 +6%。',
    stats: { attackSpeedPct: 10, moveSpeedPct: 6 },
    edges: ['start_kiri', 'k_proj2'],
  },
  {
    id: 'k_proj2',
    name: '星风追猎',
    type: 'notable',
    x: 350,
    y: 10,
    color: '#fbbf24',
    desc: '核心天赋：投射物伤害 +30%，攻击点伤 +16，移动速度 +12%，物品稀有度 +20%。',
    stats: { increasedProjectileDamage: 30, flatAttackDamage: 16, moveSpeedPct: 12, iir: 20 },
    edges: ['k_proj1', 'k_not_deadeye', 'k_not_wind', 'ks_acro'],
  },
  {
    id: 'k_eva1',
    name: '轻灵步法',
    type: 'minor',
    x: 235,
    y: 65,
    color: '#86efac',
    desc: '闪避值 +80，敏捷 +15。',
    stats: { evasion: 80, dex: 15 },
    edges: ['start_kiri', 'k_eva2', 'k_not_wind'],
  },
  {
    id: 'k_eva2',
    name: '幻影身法',
    type: 'minor',
    x: 275,
    y: 145,
    color: '#86efac',
    desc: '闪避几率 +6%，移动速度 +8%。',
    stats: { dodgeChance: 6, moveSpeedPct: 8 },
    edges: ['k_eva1', 'br_kn_1', 'k_not_wind'],
  },
  {
    id: 'k_not_wind',
    name: '风行幻影',
    type: 'notable',
    x: 360,
    y: 115,
    color: '#fbbf24',
    desc: '核心天赋：闪避值 +160，闪避几率 +10%，冷却回复 +18%，最大生命 +55。',
    stats: { evasion: 160, dodgeChance: 10, cooldownRecoveryPct: 18, maxLife: 55 },
    edges: ['k_eva1', 'k_eva2', 'k_proj2', 'ks_acro'],
  },

  // === SOUTH BRANCH: BLOOD WITCH (Nix) ===
  {
    id: 'n_chaos1',
    name: '虚空侵蚀',
    type: 'minor',
    x: -70,
    y: 235,
    color: '#c084fc',
    desc: '混沌伤害 +16%，持续伤害 +14%。',
    stats: { increasedChaosDamage: 16, increasedDotDamage: 14 },
    edges: ['start_nix', 'n_chaos2', 'n_not_plague'],
  },
  {
    id: 'n_chaos2',
    name: '蚀骨瘟疫',
    type: 'minor',
    x: -145,
    y: 275,
    color: '#c084fc',
    desc: '混沌伤害 +16%，技能范围 +12%。',
    stats: { increasedChaosDamage: 16, aoeRadiusPct: 12 },
    edges: ['n_chaos1', 'br_vn_1', 'n_not_plague'],
  },
  {
    id: 'n_not_plague',
    name: '瘟疫领主',
    type: 'notable',
    x: -120,
    y: 365,
    color: '#fbbf24',
    desc: '核心天赋：混沌与持续伤害 +35%，生命偷取 +3%，技能范围 +16%。',
    stats: { increasedChaosDamage: 35, increasedDotDamage: 25, leechLife: 3, aoeRadiusPct: 16 },
    edges: ['n_chaos1', 'n_chaos2', 'n_min2', 'v_not_blood'],
  },
  {
    id: 'n_min1',
    name: '星灵契约',
    type: 'minor',
    x: 0,
    y: 245,
    color: '#e879f9',
    desc: '召唤物伤害 +22%，最大能量护盾 +35。',
    stats: { increasedMinionDamage: 22, maxEs: 35 },
    edges: ['start_nix', 'n_min2'],
  },
  {
    id: 'n_min2',
    name: '构装军团主宰',
    type: 'notable',
    x: 0,
    y: 345,
    color: '#fbbf24',
    desc: '核心天赋：星灵傀儡上限 +1，召唤物伤害 +45%，最大生命 +50，最大能量护盾 +55。',
    stats: { maxMinionsBonus: 1, increasedMinionDamage: 45, maxLife: 50, maxEs: 55 },
    edges: ['n_min1', 'n_not_plague', 'n_not_reaper'],
  },
  {
    id: 'n_es1',
    name: '灵魂汲取',
    type: 'minor',
    x: 70,
    y: 235,
    color: '#d946ef',
    desc: '法术伤害 +14%，最大能量护盾 +38。',
    stats: { increasedSpellDamage: 14, maxEs: 38 },
    edges: ['start_nix', 'n_es2', 'n_not_reaper'],
  },
  {
    id: 'n_es2',
    name: '深渊虹吸',
    type: 'minor',
    x: 145,
    y: 275,
    color: '#d946ef',
    desc: '施法速度 +9%，魔力偷取 +2%，混沌抗性 +16%。',
    stats: { castSpeedPct: 9, leechMana: 2, chaosRes: 16 },
    edges: ['n_es1', 'br_kn_1', 'n_not_reaper'],
  },
  {
    id: 'n_not_reaper',
    name: '暗影收割者',
    type: 'notable',
    x: 125,
    y: 365,
    color: '#fbbf24',
    desc: '核心天赋：混沌与法术伤害 +28%，施法速度 +14%，暴击率 +8%，全元素抗性 +12%。',
    stats: { increasedChaosDamage: 28, increasedSpellDamage: 20, castSpeedPct: 14, critChance: 8, allRes: 12 },
    edges: ['n_es1', 'n_es2', 'n_min2', 'ks_acro'],
  },

  // === 5 ICONIC POE 2 KEYSTONES (Outer Rim) ===
  {
    id: 'ks_rt',
    name: '坚毅之心',
    englishName: 'Resolute Technique',
    type: 'keystone',
    keystoneId: 'rt',
    x: -460,
    y: -35,
    color: '#f97316',
    desc: '【基石天赋】攻击与法术永不暴击，但总击中伤害额外提高 40% (More)，且重度晕眩蓄积提高 50%！',
    stats: {},
    edges: ['v_not_titan', 'v_arm2'],
  },
  {
    id: 'ks_eo',
    name: '元素超载',
    englishName: 'Elemental Overload',
    type: 'keystone',
    keystoneId: 'eo',
    x: -115,
    y: -460,
    color: '#38bdf8',
    desc: '【基石天赋】暴击时激发 8 秒元素超载：元素总伤害额外提高 35% (More)（暴击伤害倍率固定为 125%）。',
    stats: {},
    edges: ['s_not_cataclysm', 's_es2'],
  },
  {
    id: 'ks_ci',
    name: '异灵之体',
    englishName: 'Chaos Inoculation',
    type: 'keystone',
    keystoneId: 'ci',
    x: 310,
    y: -325,
    color: '#c084fc',
    desc: '【基石天赋】最大生命固定为 1，完全免疫混沌伤害，最大能量护盾额外提高 120% (More)！',
    stats: {},
    edges: ['s_not_storm', 'k_not_deadeye'],
  },
  {
    id: 'ks_acro',
    name: '灵巧闪避',
    englishName: 'Acrobatics',
    type: 'keystone',
    keystoneId: 'acro',
    x: 455,
    y: 80,
    color: '#4ade80',
    desc: '【基石天赋】闪避几率 +25%，移动速度 +20%，但护甲降低 30%。',
    stats: {},
    edges: ['k_proj2', 'k_not_wind', 'n_not_reaper'],
  },
];

// Normalize bidirectional edges so graph traversal is always symmetric & safe
const nodeMap = new Map(RAW_NODES.map((n) => [n.id, { ...n, edges: [...(n.edges || [])] }]));
for (const node of nodeMap.values()) {
  for (const targetId of node.edges) {
    const target = nodeMap.get(targetId);
    if (target && !target.edges.includes(node.id)) {
      target.edges.push(node.id);
    }
  }
}

export const PASSIVE_NODES = Array.from(nodeMap.values());
export const PASSIVE_BY_ID = Object.fromEntries(PASSIVE_NODES.map((n) => [n.id, n]));
export const KEYSTONES = PASSIVE_NODES.filter((n) => n.type === 'keystone');

function toSet(allocated) {
  if (allocated instanceof Set) return allocated;
  if (Array.isArray(allocated)) return new Set(allocated);
  return new Set();
}

/**
 * Returns the Set of allocated nodes reachable from startNodeId via BFS.
 */
export function getConnectedNodes(allocatedSet, startNodeId) {
  const allocated = toSet(allocatedSet);
  const visited = new Set();
  if (!startNodeId || !allocated.has(startNodeId) || !PASSIVE_BY_ID[startNodeId]) {
    return visited;
  }
  const queue = [startNodeId];
  visited.add(startNodeId);
  while (queue.length > 0) {
    const curr = queue.shift();
    const node = PASSIVE_BY_ID[curr];
    if (!node) continue;
    for (const nextId of node.edges) {
      if (allocated.has(nextId) && !visited.has(nextId)) {
        visited.add(nextId);
        queue.push(nextId);
      }
    }
  }
  return visited;
}

/**
 * Checks whether nodeId can be newly allocated given current allocatedSet and class startNodeId.
 */
export function canAllocateNode(allocatedSet, nodeId, startNodeId) {
  const node = PASSIVE_BY_ID[nodeId];
  if (!node) return false;
  const allocated = toSet(allocatedSet);
  if (allocated.has(nodeId)) return false;

  // If nothing allocated yet, only the class start node can be allocated
  if (allocated.size === 0) {
    return nodeId === startNodeId;
  }

  // Must be adjacent to at least one currently allocated node
  for (const neighborId of node.edges) {
    if (allocated.has(neighborId)) {
      return true;
    }
  }
  return false;
}

/**
 * Checks whether nodeId can be refunded without disconnecting any remaining allocated nodes from startNodeId.
 */
export function canRefundNode(allocatedSet, nodeId, startNodeId) {
  const allocated = toSet(allocatedSet);
  if (!allocated.has(nodeId)) return false;
  if (nodeId === startNodeId) return false; // Start node cannot be refunded

  const remaining = new Set(allocated);
  remaining.delete(nodeId);
  if (remaining.size === 0) return true;

  const reachable = getConnectedNodes(remaining, startNodeId);
  return reachable.size === remaining.size;
}
