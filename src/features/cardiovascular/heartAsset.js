export const heartAssetPath = 'models/heart/heart.glb';

const proximalPulmonaryNames = new Set([
  'Pulmonary trunk', 'Bifurcation of pulmonary trunk', 'Left pulmonary artery', 'Right pulmonary artery',
  'Left superior pulmonary vein', 'Left inferior pulmonary vein', 'Right superior pulmonary vein', 'Right inferior pulmonary vein',
]);

export function isHeartContext(data) {
  if (data.structureId === 'lungs') return false;
  if (['pulmonary-arteries', 'pulmonary-veins'].includes(data.structureId)) return proximalPulmonaryNames.has(data.sourceName);
  return Boolean(data.structureId);
}
