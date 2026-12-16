// Path of Starglade (星穹流放) — Active Skill Gems & Support Gems
// Pure ES module, zero external dependencies.

export const ACTIVE_SKILLS = [
  // === 泰坦战士 (Vesk) ===
  {
    id: 'sunder_slam',
    name: '裂地重击',
    englishName: 'Sunder Slam',
    desc: '奋力猛击地面，释放向前蔓延的星岩冲击波，造成巨额物理范围伤害并大幅累积重度晕眩值。',
    tags: ['attack', 'melee', 'aoe', 'physical'],
    damageType: 'physical',
    baseDamageMin: 34,
    baseDamageMax: 52,
    damageEffectiveness: 1.45,
    manaCost: 10,
    cooldown: 0.55,
    castTime: 0.36,
    range: 7.5,
    radius: 4.8,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 2.1,
    behavior: 'slam',
    color: '#f97316',
    sfxCast: 'cast.vesk.q',
    sfxHit: 'hit.vesk.q',
    iconIndex: 0,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 1.0 },
  },
  {
    id: 'whirlwind',
    name: '旋风斩',
    englishName: 'Whirlwind',
    desc: '挥舞巨刃高速旋转横扫四周敌人，移动中亦可连续触发多段斩击。',
    tags: ['attack', 'melee', 'aoe', 'physical'],
    damageType: 'physical',
    baseDamageMin: 22,
    baseDamageMax: 34,
    damageEffectiveness: 1.0,
    manaCost: 8,
    cooldown: 0.28,
    castTime: 0.22,
    range: 4.5,
    radius: 4.6,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 0.9,
    behavior: 'whirlwind',
    color: '#fbbf24',
    sfxCast: 'attack.vesk',
    sfxHit: 'attack.vesk.hit',
    iconIndex: 1,
    levelScaling: { dmgPerLevel: 0.15, manaPerLevel: 0.8 },
  },
  {
    id: 'leap_slam',
    name: '跳跃震击',
    englishName: 'Leap Slam',
    desc: '腾空跃向目标位置并重重砸下，震飞并震晕落点周围的所有魔物。',
    tags: ['attack', 'melee', 'aoe', 'physical'],
    damageType: 'physical',
    baseDamageMin: 40,
    baseDamageMax: 60,
    damageEffectiveness: 1.5,
    manaCost: 14,
    cooldown: 2.4,
    castTime: 0.34,
    range: 14.0,
    radius: 5.2,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 2.5,
    behavior: 'leap',
    color: '#ea580c',
    sfxCast: 'cast.vesk.e',
    sfxHit: 'land.heavy',
    iconIndex: 2,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 1.2 },
  },
  {
    id: 'war_cry',
    name: '战争怒吼',
    englishName: 'War Cry',
    desc: '发出震慑战场的怒吼，震退周围敌人并激发8秒狂战增益：+30%伤害、+20%攻速与+15%护甲。',
    tags: ['buff', 'aoe', 'physical'],
    damageType: 'physical',
    baseDamageMin: 24,
    baseDamageMax: 36,
    damageEffectiveness: 0.9,
    manaCost: 18,
    cooldown: 8.5,
    castTime: 0.25,
    range: 7.5,
    radius: 7.5,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.8,
    buffDuration: 8.0,
    behavior: 'warcry',
    color: '#ef4444',
    sfxCast: 'cast.vesk.r',
    sfxHit: 'hit.vesk.r',
    iconIndex: 3,
    levelScaling: { dmgPerLevel: 0.14, manaPerLevel: 1.2 },
  },

  // === 星穹元素使 (Sola) ===
  {
    id: 'fireball',
    name: '炽焰火球',
    englishName: 'Fireball',
    desc: '发射灼热星炎火球，命中敌人时剧烈爆裂并点燃范围目标。可受多重投射与连锁强化。',
    tags: ['spell', 'projectile', 'aoe', 'fire'],
    damageType: 'fire',
    baseDamageMin: 28,
    baseDamageMax: 44,
    damageEffectiveness: 1.25,
    manaCost: 12,
    cooldown: 0.42,
    castTime: 0.3,
    range: 24.0,
    radius: 3.4,
    projectileCount: 1,
    projectileSpeed: 24.0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 0.85,
    igniteChance: 0.45,
    behavior: 'projectile',
    color: '#ff6b2b',
    sfxCast: 'fire.sola.q',
    sfxHit: 'hit.sola.q',
    iconIndex: 4,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.2 },
  },
  {
    id: 'frost_nova',
    name: '冰霜新星',
    englishName: 'Frost Nova',
    desc: '以自身为中心绽放极寒冰环，对四周所有敌人造成冰冷爆发伤害并施加显著冰缓减速。',
    tags: ['spell', 'aoe', 'cold'],
    damageType: 'cold',
    baseDamageMin: 36,
    baseDamageMax: 54,
    damageEffectiveness: 1.35,
    manaCost: 18,
    cooldown: 2.2,
    castTime: 0.3,
    range: 7.5,
    radius: 7.2,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.25,
    chillChance: 0.9,
    behavior: 'nova',
    color: '#38bdf8',
    sfxCast: 'fire.sola.w',
    sfxHit: 'hit.sola.w',
    iconIndex: 5,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.4 },
  },
  {
    id: 'arc_lightning',
    name: '连锁闪电',
    englishName: 'Arc Lightning',
    desc: '释放高压星弧闪电，在附近魔物间极速弹射连锁，附带感电增伤效果。',
    tags: ['spell', 'lightning'],
    damageType: 'lightning',
    baseDamageMin: 18,
    baseDamageMax: 62,
    damageEffectiveness: 1.2,
    manaCost: 14,
    cooldown: 0.48,
    castTime: 0.28,
    range: 20.0,
    radius: 9.0,
    projectileCount: 1,
    projectileSpeed: 40.0,
    pierce: 0,
    chain: 4,
    fork: 0,
    stunPower: 0.75,
    shockChance: 0.4,
    behavior: 'chain_lightning',
    color: '#facc15',
    sfxCast: 'fire.sola.e',
    sfxHit: 'hit.sola.e',
    iconIndex: 6,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.2 },
  },
  {
    id: 'comet_fall',
    name: '流星火雨',
    englishName: 'Comet Fall',
    desc: '召唤巨型炽热陨星坠落至指针区域，短暂蓄势后引发毁灭性火海冲击与高额重度晕眩。',
    tags: ['spell', 'aoe', 'fire'],
    damageType: 'fire',
    baseDamageMin: 72,
    baseDamageMax: 112,
    damageEffectiveness: 2.1,
    manaCost: 30,
    cooldown: 4.5,
    castTime: 0.42,
    range: 22.0,
    radius: 6.4,
    projectileCount: 1,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 2.4,
    igniteChance: 0.85,
    behavior: 'meteor',
    color: '#fb923c',
    sfxCast: 'fire.sola.r',
    sfxHit: 'hit.sola.r',
    iconIndex: 7,
    levelScaling: { dmgPerLevel: 0.18, manaPerLevel: 2.0 },
  },

  // 霜翎射手 — keep existing IDs for saved slots and support links.
  {
    id: 'lightning_arrow',
    name: '霜弧连射',
    englishName: 'Rime Arc',
    desc: '向前方 64° 扇区射出一排霜羽短箭，命中后碎裂，造成小范围冰霜伤害，有 45% 几率冰缓。',
    tags: ['attack', 'projectile', 'aoe', 'cold'],
    damageType: 'cold',
    baseDamageMin: 22,
    baseDamageMax: 46,
    damageEffectiveness: 1.2,
    manaCost: 9,
    cooldown: 0.34,
    castTime: 0.27,
    range: 26.0,
    radius: 3.2,
    projectileCount: 3,
    fanAngle: 64,
    projectileSpeed: 32.0,
    pierce: 1,
    chain: 1,
    fork: 0,
    stunPower: 0.8,
    chillChance: 0.45,
    behavior: 'projectile',
    vfxStyle: 'rime',
    iconUrl: './art/deck/rime.svg',
    color: '#7defff',
    sfxCast: 'fire.kiri.q',
    sfxHit: 'hit.kiri.q',
    iconIndex: 8,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 0.9 },
  },
  {
    id: 'barrage_volley',
    name: '冰棱齐射',
    englishName: 'Prism Volley',
    desc: '拉满弓弦，向前方 108° 扇区射出冰棱。每枚可穿透三次，有 30% 几率冰缓。',
    tags: ['attack', 'projectile', 'cold'],
    damageType: 'cold',
    baseDamageMin: 18,
    baseDamageMax: 29,
    damageEffectiveness: 0.95,
    manaCost: 12,
    cooldown: 0.55,
    castTime: 0.35,
    range: 25.0,
    radius: 1.2,
    projectileCount: 7,
    fanAngle: 108,
    projectileSpeed: 34.0,
    pierce: 3,
    chain: 0,
    fork: 0,
    stunPower: 0.7,
    behavior: 'projectile',
    chillChance: 0.3,
    vfxStyle: 'prism',
    iconUrl: './art/deck/prism.svg',
    color: '#91baff',
    sfxCast: 'attack.kiri',
    sfxHit: 'attack.kiri.hit',
    iconIndex: 9,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 1.0 },
  },
  {
    id: 'frost_shot',
    name: '寒冰陷阱箭',
    englishName: 'Frost Shot',
    desc: '射出冰晶凝结的猎魔箭，命中的瞬间绽放霜爆冰冻周围魔物并大幅减速。',
    tags: ['attack', 'projectile', 'aoe', 'cold'],
    damageType: 'cold',
    baseDamageMin: 26,
    baseDamageMax: 42,
    damageEffectiveness: 1.25,
    manaCost: 13,
    cooldown: 1.35,
    castTime: 0.26,
    range: 24.0,
    radius: 5.2,
    projectileCount: 1,
    projectileSpeed: 28.0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.3,
    chillChance: 0.85,
    behavior: 'projectile',
    vfxStyle: 'crystal_arrow',
    color: '#22d3ee',
    sfxCast: 'fire.kiri.w',
    sfxHit: 'hit.kiri.w',
    iconIndex: 10,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 1.1 },
  },
  {
    id: 'rain_of_arrows',
    name: '霜羽箭雨',
    englishName: 'Frostplume Rain',
    desc: '向天空射出霜羽，向目标区域降下三波冰霜箭雨，有 25% 几率冰缓敌人。',
    tags: ['attack', 'aoe', 'projectile', 'cold'],
    damageType: 'cold',
    chillChance: 0.25,
    baseDamageMin: 50,
    baseDamageMax: 78,
    damageEffectiveness: 1.75,
    manaCost: 22,
    cooldown: 3.2,
    castTime: 0.32,
    range: 23.0,
    radius: 6.5,
    projectileCount: 5,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.2,
    behavior: 'arrow_rain',
    color: '#7dd3fc',
    sfxCast: 'fire.kiri.r',
    sfxHit: 'hit.kiri.r',
    iconIndex: 11,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.6 },
  },

  // === 暗影唤灵师 (Nix) ===
  {
    id: 'essence_drain',
    name: '灵魂撕裂',
    englishName: 'Essence Drain',
    desc: '发射侵蚀灵魂的虚空紫弹，施加高额混沌持续伤害并将部分伤害转化为自身生命回复。',
    tags: ['spell', 'projectile', 'chaos'],
    damageType: 'chaos',
    baseDamageMin: 24,
    baseDamageMax: 38,
    damageEffectiveness: 1.2,
    manaCost: 11,
    cooldown: 0.42,
    castTime: 0.28,
    range: 24.0,
    radius: 1.6,
    projectileCount: 1,
    projectileSpeed: 24.0,
    pierce: 1,
    chain: 0,
    fork: 0,
    stunPower: 0.65,
    dotDps: 26,
    dotDuration: 4.0,
    leechLifeBonus: 0.06,
    behavior: 'dot_bolt',
    color: '#c084fc',
    sfxCast: 'fire.nix.q',
    sfxHit: 'hit.nix.q',
    iconIndex: 12,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.0 },
  },
  {
    id: 'contagion_nova',
    name: '混沌瘟疫',
    englishName: 'Contagion Nova',
    desc: '引爆扩散的虚空瘴气新星，使范围内敌人感染混沌瘟疫；目标死亡时瘟疫将爆裂并传染给周围魔物！',
    tags: ['spell', 'aoe', 'chaos'],
    damageType: 'chaos',
    baseDamageMin: 28,
    baseDamageMax: 42,
    damageEffectiveness: 1.25,
    manaCost: 17,
    cooldown: 2.0,
    castTime: 0.3,
    range: 18.0,
    radius: 6.5,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 0.9,
    dotDps: 22,
    dotDuration: 5.0,
    spreadOnDeath: true,
    behavior: 'nova',
    color: '#a855f7',
    sfxCast: 'fire.nix.w',
    sfxHit: 'hit.nix.w',
    iconIndex: 13,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.3 },
  },
  {
    id: 'summon_constructs',
    name: '召唤星灵傀儡',
    englishName: 'Summon Constructs',
    desc: '从星界裂隙唤出效忠于你的星灵构装体（默认上限3只），自动追击并轰击附近敌人。',
    tags: ['spell', 'minion', 'chaos'],
    damageType: 'chaos',
    baseDamageMin: 22,
    baseDamageMax: 34,
    damageEffectiveness: 1.0,
    manaCost: 24,
    cooldown: 5.0,
    castTime: 0.35,
    range: 12.0,
    radius: 4.0,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 0.8,
    maxMinions: 3,
    minionDuration: 35.0,
    behavior: 'summon',
    color: '#e879f9',
    sfxCast: 'fire.nix.e',
    sfxHit: 'hit.nix.e',
    iconIndex: 14,
    levelScaling: { dmgPerLevel: 0.16, manaPerLevel: 1.5 },
  },
  {
    id: 'soul_rend',
    name: '暗影收割',
    englishName: 'Soul Rend',
    desc: '化作虚空残影高速突进斩裂路径上的敌人，引爆其身上的混沌持续伤并造成爆发收割。',
    tags: ['spell', 'melee', 'aoe', 'chaos'],
    damageType: 'chaos',
    baseDamageMin: 46,
    baseDamageMax: 70,
    damageEffectiveness: 1.65,
    manaCost: 20,
    cooldown: 3.0,
    castTime: 0.24,
    range: 13.0,
    radius: 4.8,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.5,
    dotDps: 20,
    dotDuration: 3.5,
    behavior: 'dash_slash',
    color: '#d946ef',
    sfxCast: 'fire.nix.r',
    sfxHit: 'hit.nix.r',
    iconIndex: 15,
    levelScaling: { dmgPerLevel: 0.18, manaPerLevel: 1.5 },
  },

  // === 通用掉落跨职业技能宝石 ===
  {
    id: 'molten_slam',
    name: '熔岩重锤',
    englishName: 'Molten Slam',
    desc: '携烈焰砸碎大地，同时向四周喷射炽热熔岩震荡波，附加高额点燃与重度晕眩。',
    tags: ['attack', 'melee', 'aoe', 'fire'],
    damageType: 'fire',
    baseDamageMin: 42,
    baseDamageMax: 66,
    damageEffectiveness: 1.6,
    manaCost: 15,
    cooldown: 0.85,
    castTime: 0.36,
    range: 8.0,
    radius: 5.5,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 2.0,
    igniteChance: 0.65,
    behavior: 'slam',
    color: '#ff4500',
    sfxCast: 'fire.rook.q',
    sfxHit: 'hit.rook.q',
    iconIndex: 16,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.2 },
  },
  {
    id: 'phantom_strike',
    name: '幻影瞬斩',
    englishName: 'Phantom Strike',
    desc: '瞬闪穿透敌阵并斩出雷光残影，兼具极速机动与高额暴击雷电伤害。',
    tags: ['attack', 'melee', 'aoe', 'lightning'],
    damageType: 'lightning',
    baseDamageMin: 38,
    baseDamageMax: 64,
    damageEffectiveness: 1.45,
    manaCost: 15,
    cooldown: 2.2,
    castTime: 0.2,
    range: 13.5,
    radius: 4.2,
    projectileCount: 0,
    projectileSpeed: 0,
    pierce: 0,
    chain: 0,
    fork: 0,
    stunPower: 1.2,
    shockChance: 0.5,
    behavior: 'dash_slash',
    color: '#38bdf8',
    sfxCast: 'blink',
    sfxHit: 'hit.vela.q',
    iconIndex: 17,
    levelScaling: { dmgPerLevel: 0.17, manaPerLevel: 1.1 },
  },
];

export const ACTIVE_SKILL_BY_ID = Object.fromEntries(ACTIVE_SKILLS.map((s) => [s.id, s]));

export const SUPPORT_GEMS = [
  {
    id: 'sup_gmp',
    name: '多重投射',
    englishName: 'Greater Multiple Projectiles',
    desc: '投射物数量 +2，总伤害降低 15%，魔力消耗提高 20%。',
    shortTag: '+2投射',
    color: '#4ade80',
    iconIndex: 20,
    manaMultiplier: 1.2,
    damageMore: -0.15,
    addProjectiles: 2,
    compatibleTags: ['projectile', 'spell', 'attack'],
  },
  {
    id: 'sup_chain',
    name: '连锁',
    englishName: 'Chain',
    desc: '技能命中后额外连锁弹射 +2 次，总伤害降低 10%，魔力消耗提高 20%。',
    shortTag: '+2连锁',
    color: '#38bdf8',
    iconIndex: 21,
    manaMultiplier: 1.2,
    damageMore: -0.1,
    addChain: 2,
    compatibleTags: ['projectile', 'lightning', 'spell', 'attack'],
  },
  {
    id: 'sup_fork',
    name: '分裂',
    englishName: 'Fork',
    desc: '投射物命中目标时分裂为 2 枚额外投射物，魔力消耗提高 15%。',
    shortTag: '分裂×2',
    color: '#22d3ee',
    iconIndex: 22,
    manaMultiplier: 1.15,
    damageMore: -0.05,
    addFork: 1,
    compatibleTags: ['projectile', 'attack', 'spell'],
  },
  {
    id: 'sup_aoe',
    name: '扩大范围',
    englishName: 'Increased Area of Effect',
    desc: '技能效果范围半径提高 40%，魔力消耗提高 15%。',
    shortTag: '+40%范围',
    color: '#60a5fa',
    iconIndex: 23,
    manaMultiplier: 1.15,
    damageMore: 0.05,
    radiusMult: 1.4,
    compatibleTags: ['aoe', 'melee', 'spell', 'attack', 'buff'],
  },
  {
    id: 'sup_conc',
    name: '集中效应',
    englishName: 'Concentrated Effect',
    desc: '范围技能获得 45% 更多伤害，但效果范围缩小 20%，魔力消耗提高 20%。',
    shortTag: '+45%总伤',
    color: '#f97316',
    iconIndex: 24,
    manaMultiplier: 1.2,
    damageMore: 0.45,
    radiusMult: 0.8,
    compatibleTags: ['aoe', 'melee', 'spell', 'attack'],
  },
  {
    id: 'sup_faster',
    name: '快速施法/攻击',
    englishName: 'Faster Casting / Attacks',
    desc: '施法与攻击速度提高 30%，冷却时间缩短 20%，魔力消耗提高 15%。',
    shortTag: '+30%速',
    color: '#a3e635',
    iconIndex: 25,
    manaMultiplier: 1.15,
    damageMore: 0,
    speedMult: 1.3,
    cooldownMult: 0.8,
    compatibleTags: ['attack', 'spell', 'buff', 'minion'],
  },
  {
    id: 'sup_added_fire',
    name: '附加火焰',
    englishName: 'Added Fire Damage',
    desc: '获得相当于技能伤害 35% 的额外火焰伤害，并附加 40% 点燃几率。',
    shortTag: '+35%火焰',
    color: '#ef4444',
    iconIndex: 26,
    manaMultiplier: 1.15,
    damageMore: 0,
    extraFirePct: 0.35,
    addIgniteChance: 0.4,
    compatibleTags: ['attack', 'spell', 'minion'],
  },
  {
    id: 'sup_crit',
    name: '暴击强化',
    englishName: 'Increased Critical Strikes',
    desc: '基础暴击率 +15%，暴击伤害倍率 +40%，魔力消耗提高 15%。',
    shortTag: '+15%暴击',
    color: '#facc15',
    iconIndex: 27,
    manaMultiplier: 1.15,
    damageMore: 0,
    flatCritChance: 15,
    addCritMulti: 40,
    compatibleTags: ['attack', 'spell'],
  },
  {
    id: 'sup_leech',
    name: '生命与魔力偷取',
    englishName: 'Life & Mana Leech',
    desc: '技能击中偷取 5% 生命与 3% 魔力，确保持续续航，魔力消耗提高 10%。',
    shortTag: '双偷取',
    color: '#ec4899',
    iconIndex: 28,
    manaMultiplier: 1.1,
    damageMore: 0,
    addLeechLife: 0.05,
    addLeechMana: 0.03,
    compatibleTags: ['attack', 'spell', 'melee', 'projectile', 'aoe'],
  },
  {
    id: 'sup_brutality',
    name: '重击震晕',
    englishName: 'Heavy Stun Brutality',
    desc: '重度晕眩蓄积提高 60%，总伤害提高 25%，魔力消耗提高 15%。',
    shortTag: '+60%晕眩',
    color: '#f59e0b',
    iconIndex: 29,
    manaMultiplier: 1.15,
    damageMore: 0.25,
    stunMult: 1.6,
    compatibleTags: ['attack', 'spell', 'melee', 'aoe', 'projectile'],
  },
];

export const SUPPORT_GEM_BY_ID = Object.fromEntries(SUPPORT_GEMS.map((g) => [g.id, g]));

export function getActiveSkill(id) {
  return ACTIVE_SKILL_BY_ID[id] || ACTIVE_SKILLS[0];
}

export function getSupportGem(id) {
  return SUPPORT_GEM_BY_ID[id] || null;
}

/**
 * Computes the final effective parameters of an Active Skill with its socketed Support Gems
 * and aggregated character stats (from poe2/systems/stats.js).
 */
export function computeEffectiveSkill(skillId, skillLevel = 1, supportIds = [], playerStats = {}) {
  const skill = getActiveSkill(skillId);
  const lvl = Math.max(1, Math.floor(skillLevel || 1));
  const lvlMult = 1 + (lvl - 1) * (skill.levelScaling?.dmgPerLevel ?? 0.16);

  const tags = skill.tags || [];
  const isAttack = tags.includes('attack');
  const isSpell = tags.includes('spell');
  const isMelee = tags.includes('melee');
  const isProjectile = tags.includes('projectile');
  const isAoe = tags.includes('aoe');
  const isMinion = tags.includes('minion');
  const dmgType = skill.damageType || 'physical';

  // Flat damage contribution from weapon / gear / stats
  const eff = skill.damageEffectiveness ?? 1.0;
  let flatMin = skill.baseDamageMin * lvlMult;
  let flatMax = skill.baseDamageMax * lvlMult;

  if (isAttack) {
    flatMin += (playerStats.flatAttackMin || 0) * eff;
    flatMax += (playerStats.flatAttackMax || 0) * eff;
  }
  if (isSpell) {
    flatMin += (playerStats.flatSpellMin || 0) * eff;
    flatMax += (playerStats.flatSpellMax || 0) * eff;
  }

  // Element-specific flat damage from items
  const flatTypeBonus = playerStats[`flat_${dmgType}`] || 0;
  flatMin += flatTypeBonus * 0.85 * eff;
  flatMax += flatTypeBonus * 1.15 * eff;

  // Increased damage sum (additive % bucket)
  let incDmgPct = playerStats.increasedDamage || 0;
  if (isAttack) incDmgPct += playerStats.increasedAttackDamage || 0;
  if (isSpell) incDmgPct += playerStats.increasedSpellDamage || 0;
  if (isMelee) incDmgPct += playerStats.increasedMeleeDamage || 0;
  if (isProjectile) incDmgPct += playerStats.increasedProjectileDamage || 0;
  if (isAoe) incDmgPct += playerStats.increasedAreaDamage || 0;
  if (isMinion) incDmgPct += playerStats.increasedMinionDamage || 0;

  if (dmgType === 'physical') incDmgPct += playerStats.increasedPhysDamage || 0;
  if (dmgType === 'fire') incDmgPct += (playerStats.increasedFireDamage || 0) + (playerStats.increasedElementalDamage || 0);
  if (dmgType === 'cold') incDmgPct += (playerStats.increasedColdDamage || 0) + (playerStats.increasedElementalDamage || 0);
  if (dmgType === 'lightning') incDmgPct += (playerStats.increasedLightningDamage || 0) + (playerStats.increasedElementalDamage || 0);
  if (dmgType === 'chaos') incDmgPct += playerStats.increasedChaosDamage || 0;

  // More multipliers (multiplicative bucket)
  let moreDmgMult = playerStats.moreDamageMult || 1.0;
  const isElemental = dmgType === 'fire' || dmgType === 'cold' || dmgType === 'lightning';
  if (isElemental && playerStats.moreElementalMult) {
    moreDmgMult *= playerStats.moreElementalMult;
  }

  let manaMult = 1.0;
  let radiusMult = 1 + (playerStats.aoeRadiusPct || 0) / 100;
  let speedMult = 1 + ((isSpell ? playerStats.castSpeedPct : playerStats.attackSpeedPct) || 0) / 100;
  let cooldownMult = 1 / Math.max(0.25, 1 + (playerStats.cooldownRecoveryPct || 0) / 100);
  let stunMult = 1 + (playerStats.stunBuildupPct || 0) / 100;

  let projectileCount = skill.projectileCount || 0;
  if (isProjectile && projectileCount > 0) {
    projectileCount += playerStats.extraProjectiles || 0;
  }
  let chain = skill.chain || 0;
  let fork = skill.fork || 0;
  let pierce = skill.pierce || 0;
  let extraFire = (playerStats.extraFirePct || 0) / 100;
  let leechLife = (playerStats.leechLife || 0) / 100 + (skill.leechLifeBonus || 0);
  let leechMana = (playerStats.leechMana || 0) / 100;
  let flatCritBonus = 0;
  let critMultiBonus = 0;
  let igniteChance = skill.igniteChance || 0;
  const chillChance = skill.chillChance || 0;
  const shockChance = skill.shockChance || 0;

  // Apply unique support gems (deduplicated, max 3)
  const appliedSupports = [];
  const seen = new Set();
  for (const sid of (supportIds || [])) {
    if (!sid || seen.has(sid) || appliedSupports.length >= 3) continue;
    const sup = SUPPORT_GEM_BY_ID[sid];
    if (!sup) continue;
    seen.add(sid);
    appliedSupports.push(sup);

    if (sup.manaMultiplier) manaMult *= sup.manaMultiplier;
    if (sup.damageMore) moreDmgMult *= (1 + sup.damageMore);
    if (sup.addProjectiles) {
      // Allow GMP to add projectiles even to skills that have >=1 proj, or grant proj count for arrow_rain/meteor/proj
      if (projectileCount > 0 || isProjectile) {
        projectileCount += sup.addProjectiles;
      }
    }
    if (sup.addChain) chain += sup.addChain;
    if (sup.addFork) fork += sup.addFork;
    if (sup.radiusMult) radiusMult *= sup.radiusMult;
    if (sup.speedMult) speedMult *= sup.speedMult;
    if (sup.cooldownMult) cooldownMult *= sup.cooldownMult;
    if (sup.extraFirePct) extraFire += sup.extraFirePct;
    if (sup.addIgniteChance) igniteChance = Math.min(1, igniteChance + sup.addIgniteChance);
    if (sup.flatCritChance) flatCritBonus += sup.flatCritChance;
    if (sup.addCritMulti) critMultiBonus += sup.addCritMulti;
    if (sup.addLeechLife) leechLife += sup.addLeechLife;
    if (sup.addLeechMana) leechMana += sup.addLeechMana;
    if (sup.stunMult) stunMult *= sup.stunMult;
  }

  // Keystone overrides
  const keystones = playerStats.keystones || {};
  let critChance = Math.min(95, Math.max(0, (playerStats.critChance ?? 8) + flatCritBonus));
  let critMulti = (playerStats.critMulti ?? 150) + critMultiBonus;

  if (keystones.rt) {
    // 坚毅之心: Never crit, +40% More Hit Damage & +50% Stun
    critChance = 0;
    moreDmgMult *= 1.4;
    stunMult *= 1.5;
  }
  if (keystones.eo) {
    // 元素超载: Crit multi fixed 125% (proc gives +35% More Elemental in stats.js)
    critMulti = 125;
  }

  const totalMult = Math.max(0.1, (1 + incDmgPct / 100) * moreDmgMult);
  const minDmg = Math.max(1, Math.round(flatMin * totalMult));
  const maxDmg = Math.max(minDmg + 1, Math.round(flatMax * totalMult));
  const avgBaseHit = (minDmg + maxDmg) * 0.5;
  const effectiveHitWithFire = avgBaseHit * (1 + extraFire);

  // Critical expected damage multiplier
  const critFactor = 1 + (critChance / 100) * (Math.max(100, critMulti) / 100 - 1);

  const rawManaCost = (skill.manaCost + (lvl - 1) * (skill.levelScaling?.manaPerLevel ?? 1.0)) * manaMult;
  const finalCost = Math.max(0, Math.round(rawManaCost));
  const manaCost = keystones.bm ? 0 : finalCost;
  const lifeCost = keystones.bm ? finalCost : 0;

  const cooldown = Number(Math.max(0.12, skill.cooldown * cooldownMult / Math.max(0.6, Math.sqrt(speedMult))).toFixed(2));
  const castTime = Number(Math.max(0.1, skill.castTime / Math.max(0.5, speedMult)).toFixed(2));
  const radius = Number((skill.radius * radiusMult).toFixed(2));
  const stunPower = Number((skill.stunPower * stunMult).toFixed(2));

  // DoT scaling (for Chaos / Essence Drain / Contagion)
  const dotInc = 1 + ((playerStats.increasedDamage || 0) + (playerStats.increasedChaosDamage || 0) + (playerStats.increasedDotDamage || 0)) / 100;
  const dotDps = skill.dotDps ? Math.round(skill.dotDps * lvlMult * dotInc * moreDmgMult) : 0;
  const dotDuration = skill.dotDuration || 0;

  const maxMinions = skill.maxMinions ? skill.maxMinions + (playerStats.maxMinionsBonus || 0) : 0;

  // Estimate sheet DPS
  const cycleTime = Math.max(castTime, cooldown);
  const hitProjFactor = skill.behavior === 'arrow_rain'
    ? Math.max(1, projectileCount * 0.45)
    : (projectileCount > 1 ? 1 + (projectileCount - 1) * 0.35 : 1);
  const dpsEstimate = Math.round((effectiveHitWithFire * critFactor * hitProjFactor) / cycleTime + dotDps);

  return {
    id: skill.id,
    name: skill.name,
    desc: skill.desc,
    skill,
    level: lvl,
    supportIds: appliedSupports.map((s) => s.id),
    tags,
    damageType: dmgType,
    behavior: skill.behavior,
    vfxStyle: skill.vfxStyle,
    fanAngle: skill.fanAngle,
    minDmg,
    maxDmg,
    avgHit: Math.round(effectiveHitWithFire),
    manaCost,
    lifeCost,
    cooldown,
    castTime,
    range: skill.range,
    radius,
    projectileCount,
    projectileSpeed: skill.projectileSpeed || 0,
    pierce,
    chain,
    fork,
    stunPower,
    leechLife: Number(leechLife.toFixed(3)),
    leechMana: Number(leechMana.toFixed(3)),
    extraFire: Number(extraFire.toFixed(2)),
    igniteChance: Number(igniteChance.toFixed(2)),
    chillChance,
    shockChance,
    dotDps,
    dotDuration,
    spreadOnDeath: Boolean(skill.spreadOnDeath),
    maxMinions,
    minionDuration: skill.minionDuration || 0,
    buffDuration: skill.buffDuration || 0,
    critChance: Number(critChance.toFixed(1)),
    critMulti: Math.round(critMulti),
    dpsEstimate,
    color: skill.color,
    sfxCast: skill.sfxCast,
    sfxHit: skill.sfxHit,
    iconIndex: skill.iconIndex,
  };
}
