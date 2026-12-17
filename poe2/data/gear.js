// Sprite numbers are stable across equipment, tooltips, world drops and saves.
// The grid footprint is independent of the transparent image's pixel bounds.
const sprites = [
  [2, 4, 'wpn_titan_greataxe'],
  [1, 3, 'wpn_starforged_blade'],
  [2, 4, 'wpn_ember_staff'],
  [2, 4, 'wpn_astral_archstaff'],
  [2, 4, 'wpn_gale_bow'],
  [2, 4, 'wpn_solar_recurve'],
  [1, 2, 'wpn_void_wand'],
  [2, 2, 'helm_iron_greathelm'],
  [2, 2, 'helm_celestial_circlet', 'helm_astral_circlet'],
  [2, 2, 'helm_hunter_hood'],
  [2, 3, 'body_astral_plate', 'shoulder_astral'],
  [2, 3, 'body_starweave_robe', 'body_occultist_vestment'],
  [2, 3, 'body_ranger_brigandine'],
  [2, 2, 'boots_titan_greaves', 'pants_sky'],
  [2, 2, 'boots_windstep', 'boots_sorcerer_slippers'],
  [2, 2, 'gloves_gale'],
  [2, 1, 'belt_titan'],
  [1, 1, 'ring_ruby_band', 'ring_ruby'],
  [1, 1, 'ring_sapphire_band', 'ring_diamond_band'],
  [1, 1, 'ring_amethyst_band'],
  [1, 1, 'amulet_amber', 'amulet_gold'],
  [1, 1, 'amulet_onyx'],
  [2, 3, 'offhand_quiver'],
  [2, 2, 'offhand_focus'],
];

const byBase = new Map();
const icons = sprites.map(([gridW, gridH, ...ids], iconIndex) => {
  const info = { gridW, gridH, iconIndex };
  for (const id of ids) byBase.set(id, info);
  return info;
});
const bySlot = { weapon: 1, helmet: 7, body: 10, boots: 13, gloves: 15, belt: 16, ring: 17, amulet: 20, offhand: 23 };

export function gearInfo(item) {
  return byBase.get(item.baseId || item.id) || icons[bySlot[item.slot] ?? 17];
}

export function gearUrl(index) {
  return './art/gear/' + index + '.png';
}
