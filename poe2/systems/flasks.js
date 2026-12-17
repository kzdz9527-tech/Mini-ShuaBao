export function flaskRecovery(flask, max) {
  const life = flask.kind === 'life';
  return Math.max(life ? 25 : 20, Math.round(max * (flask.healPct ?? (life ? 0.48 : 0.55))));
}

export function flaskCost(flask) {
  return flask.chargeCost > 0 ? flask.chargeCost : 20;
}
