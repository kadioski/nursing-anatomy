// The licensed GLB is the geometry source of truth. These rules translate its
// anatomical metadata into the site's nursing lessons, never mesh-array indices
// or loader-rewritten node names. Unrecognised bones must not be mislabelled.
export const skeletonAssetPath = 'models/ecorche/ecorche.meshopt.glb';
export const skeletonAssetSha256 = 'cc43a8b4f218bee5da78d6c1746bd21470d1d93c6878e33b4ccdbcfc7a72b98e';

const cranialBones = new Set(['frontal bone', 'parietal bone', 'temporal bone', 'occipital bone', 'sphenoid bone', 'ethmoid']);
const facialBones = new Set(['maxilla', 'zygomatic bone', 'nasal bone', 'lacrimal bone', 'palatine bone', 'inferior nasal concha', 'vomer']);
const carpals = new Set(['scaphoid', 'lunate', 'triquetrum', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate']);
const tarsals = new Set(['talus', 'calcaneus', 'cuboid bone', 'medial cuneiform bone', 'intermediate cuneiform bone', 'lateral cuneiform bone']);
const longBones = new Set(['clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'femur', 'patella', 'tibia', 'fibula']);

export function describeBone(metadata) {
  if (metadata.layer !== 'skeleton' || metadata.tissue !== 'bone') return null;
  const label = metadata.name;
  if (!label || !metadata.fma) return null;
  const name = label.toLowerCase().replace(/^(left|right) /, '');
  let id;
  if (longBones.has(name)) id = name;
  else if (cranialBones.has(name)) id = 'cranium';
  else if (facialBones.has(name)) id = 'facial-bones';
  else if (carpals.has(name)) id = 'carpals';
  else if (tarsals.has(name) || /^navicular bone of (left|right) foot$/.test(name)) id = 'tarsals';
  else if (name === 'mandible') id = 'mandible';
  else if (name === 'sacrum') id = 'sacrum';
  else if (name === 'hip bone') id = 'pelvis';
  else if (['body of sternum', 'manubrium', 'xiphoid process'].includes(name)) id = 'sternum';
  else if (name === 'atlas' || name === 'axis' || / vertebra$/.test(name)) id = 'vertebral-column';
  else if (/ rib$/.test(name)) id = 'ribs';
  else if (/ metacarpal bone$/.test(name)) id = 'metacarpals';
  else if (/ metatarsal bone$/.test(name)) id = 'metatarsals';
  else if (/phalanx of .* (finger|thumb)$/.test(name)) id = 'phalanges-hand';
  else if (/phalanx of .* toe$/.test(name)) id = 'phalanges-foot';
  if (!id) return null;
  return { key: metadata.fma, id, label, side: metadata.side, fma: metadata.fma };
}

// Teeth and joint/cartilage context retain their real geometry and vertex
// colors, but are not presented as independently selectable bones.
export function isSkeletonContext(metadata) {
  return metadata.layer === 'skeleton' && (metadata.tissue === 'tooth'
    || (metadata.tissue === 'cartilage' && /costal|intervertebral/i.test(metadata.name)));
}
