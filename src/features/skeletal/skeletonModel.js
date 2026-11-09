// Original, simplified three-dimensional teaching model. Coordinates use +Y up
// and +Z anterior. Right/left refer to the patient's anatomical position.
// Each independent bone maps to the existing, shared educational entry.
const round = (position, scale) => ({ type: 'round', position, scale });
const curve = (points, radius) => ({ type: 'curve', points, radius });
const plate = (outline, depth, position, holes = []) => ({ type: 'plate', outline, depth, position, holes });

function longBone(start, end, radius, head = radius * 1.5) {
  return [
    curve([start, end], radius),
    round(start, [head, head * 0.85, head]),
    round(end, [radius * 1.65, radius * 1.1, radius * 1.3]),
  ];
}

function buildSkeleton() {
  const model = [];
  const add = (key, id, label, parts) => model.push({ key, id, label, parts });

  // Cranial vault, facial skeleton with open orbits, nasal aperture, and teeth.
  add('cranium', 'cranium', 'Cranium', [
    round([0, 4.77, -0.04], [0.48, 0.59, 0.43]),
    plate([[-0.43, 0.18], [-0.48, -0.05], [-0.3, -0.4], [0.3, -0.4], [0.48, -0.05], [0.43, 0.18]], 0.16, [0, 4.5, 0.33], [
      [[-0.36, 0.04], [-0.15, 0.07], [-0.12, -0.1], [-0.3, -0.15]],
      [[0.15, 0.07], [0.36, 0.04], [0.3, -0.15], [0.12, -0.1]],
      [[0, -0.13], [0.09, -0.28], [-0.09, -0.28]],
    ]),
    ...Array.from({ length: 8 }, (_, i) => round([(i - 3.5) * 0.065, 4.08, 0.46 - Math.abs(i - 3.5) * 0.016], [0.03, 0.055, 0.04])),
  ]);
  add('mandible', 'mandible', 'Mandible', [
    curve([[-0.39, 4.36, 0.06], [-0.36, 4.01, 0.19], [-0.22, 3.94, 0.39], [0, 3.91, 0.45], [0.22, 3.94, 0.39], [0.36, 4.01, 0.19], [0.39, 4.36, 0.06]], 0.065),
    ...Array.from({ length: 8 }, (_, i) => round([(i - 3.5) * 0.064, 4.01, 0.46 - Math.abs(i - 3.5) * 0.017], [0.028, 0.045, 0.035])),
  ]);

  // 7 cervical, 12 thoracic, 5 lumbar vertebrae with posterior processes.
  for (let i = 0; i < 24; i++) {
    const cervical = i < 7;
    const lumbar = i >= 19;
    const number = cervical ? i + 1 : lumbar ? i - 18 : i - 6;
    const y = 3.82 - i * 0.176;
    const z = cervical ? -0.12 : lumbar ? -0.14 : -0.34;
    const width = cervical ? 0.11 : lumbar ? 0.21 : 0.16;
    add(`vertebra-${i}`, 'vertebral-column', `${cervical ? 'Cervical' : lumbar ? 'Lumbar' : 'Thoracic'} vertebra ${cervical ? 'C' : lumbar ? 'L' : 'T'}${number}`, [
      round([0, y, z], [width, 0.073, 0.13]),
      curve([[-width * 1.55, y - 0.025, z - 0.12], [0, y, z - 0.06], [width * 1.55, y - 0.025, z - 0.12]], 0.035),
      curve([[0, y, z - 0.1], [0, y - 0.07, z - 0.37]], 0.04),
    ]);
  }

  add('sternum', 'sternum', 'Sternum', [
    plate([[-0.14, 0.55], [0.14, 0.55], [0.17, 0.33], [0.09, 0.22], [0.08, -0.5], [0, -0.69], [-0.08, -0.5], [-0.09, 0.22], [-0.17, 0.33]], 0.1, [0, 2.35, 0.59]),
  ]);
  add('sacrum', 'sacrum', 'Sacrum', [
    plate([[-0.29, 0.3], [0.29, 0.3], [0.24, -0.04], [0, -0.63], [-0.24, -0.04]], 0.19, [0, -0.62, -0.31]),
    curve([[0, -1.2, -0.25], [0, -1.4, -0.16]], 0.05),
  ]);

  for (const side of [-1, 1]) {
    const name = side < 0 ? 'Right' : 'Left';
    const p = (x, y, z) => [side * x, y, z];
    add(`${name}-clavicle`, 'clavicle', `${name} clavicle`, [
      curve([p(0.11, 2.94, 0.58), p(0.43, 3.03, 0.54), p(0.79, 3.02, 0.3), p(1.12, 3.05, 0.15)], 0.067),
    ]);
    add(`${name}-scapula`, 'scapula', `${name} scapula`, [
      plate([[side * 0.34, 0.43], [side * 1.05, 0.5], [side * 1.14, 0.16], [side * 0.64, -0.65]], 0.065, [0, 2.5, -0.67]),
      curve([p(0.4, 2.91, -0.72), p(0.85, 2.89, -0.82), p(1.2, 3.05, -0.13)], 0.07),
    ]);

    // Twelve pairs: 1–7 true ribs, 8–10 indirectly attached, 11–12 floating.
    for (let rib = 0; rib < 12; rib++) {
      const y = 2.73 - rib * 0.175;
      const width = rib < 3 ? 0.62 + rib * 0.13 : 1.02 - (rib - 3) * 0.065;
      const floating = rib >= 10;
      const endX = rib < 7 ? 0.12 : floating ? width * 0.77 : 0.27 + (rib - 7) * 0.1;
      add(`${name}-rib-${rib + 1}`, 'ribs', `${name} rib ${rib + 1}`, [
        curve([p(0.12, y, -0.39), p(width * 0.68, y + 0.07, -0.61), p(width, y - 0.08, -0.1), p(width * 0.85, y - 0.27, 0.48), p(endX, y - 0.13, floating ? 0.24 : 0.62)], 0.037),
      ]);
    }

    add(`${name}-humerus`, 'humerus', `${name} humerus`, longBone(p(1.22, 2.89, 0), p(1.57, 1.12, 0.02), 0.105, 0.19));
    add(`${name}-radius`, 'radius', `${name} radius`, longBone(p(1.66, 0.96, 0.04), p(1.98, -0.52, 0.05), 0.055, 0.075));
    add(`${name}-ulna`, 'ulna', `${name} ulna`, longBone(p(1.49, 1.02, -0.02), p(1.81, -0.51, -0.02), 0.05, 0.09));

    // Eight individual carpals, five metacarpals and fourteen phalanges per hand.
    const carpalNames = ['Scaphoid', 'Lunate', 'Triquetrum', 'Pisiform', 'Trapezium', 'Trapezoid', 'Capitate', 'Hamate'];
    carpalNames.forEach((carpal, i) => add(`${name}-carpal-${i}`, 'carpals', `${name} ${carpal.toLowerCase()}`, [
      round(p(1.8 + (i % 4) * 0.074, -0.64 - Math.floor(i / 4) * 0.1, 0.01 + (i === 3 ? 0.08 : 0)), [0.043, 0.045, 0.055]),
    ]));
    for (let digit = 0; digit < 5; digit++) {
      const thumb = digit === 0;
      const x = 2.04 - digit * 0.085;
      const endX = x + (thumb ? 0.24 : (2 - digit) * 0.014);
      const endY = thumb ? -1.02 : -1.22;
      add(`${name}-metacarpal-${digit}`, 'metacarpals', `${name} metacarpal ${digit + 1}`, longBone(p(x, -0.8, 0.01), p(endX, endY, 0.025), 0.026));
      const count = thumb ? 2 : 3;
      const length = thumb ? 0.14 : 0.18 - Math.abs(digit - 2) * 0.025;
      for (let segment = 0; segment < count; segment++) {
        add(`${name}-finger-${digit}-${segment}`, 'phalanges-hand', `${name} ${['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'][digit]}, ${['proximal', count === 2 ? 'distal' : 'middle', 'distal'][segment]} phalanx`,
          longBone(p(endX + (thumb ? segment * 0.06 : 0), endY - 0.04 - segment * length, 0.025), p(endX + (thumb ? (segment + 1) * 0.06 : 0), endY - 0.02 - (segment + 1) * length, 0.03), 0.022));
      }
    }

    // Pelvic ring: broad iliac wings, acetabulum, and open obturator foramina.
    const outline = [[0.2, 0.24], [0.45, 0.48], [0.88, 0.58], [1.04, 0.29], [0.94, -0.06], [0.63, -0.31], [0.55, -0.72], [0.22, -0.88], [0.04, -0.72], [0.18, -0.48], [0.34, -0.3]];
    const hole = [[0.27, -0.44], [0.46, -0.38], [0.49, -0.64], [0.26, -0.72], [0.17, -0.64]];
    add(`${name}-hip`, 'pelvis', `${name} hip bone`, [
      plate(outline.map(([x, y]) => [side * x, y]), 0.16, [0, -0.56, -0.02], [hole.map(([x, y]) => [side * x, y])]),
      curve([p(0.26, -0.33, -0.21), p(0.66, -0.08, -0.32), p(0.96, -0.3, 0)], 0.085),
    ]);
    add(`${name}-femur`, 'femur', `${name} femur`, [
      ...longBone(p(0.7, -1.25, 0.03), p(0.48, -3.09, 0.03), 0.12, 0.18),
      ...longBone(p(0.42, -1.1, 0.02), p(0.7, -1.3, 0.03), 0.09, 0.17),
    ]);
    add(`${name}-patella`, 'patella', `${name} patella`, [round(p(0.48, -3.12, 0.23), [0.13, 0.16, 0.075])]);
    add(`${name}-tibia`, 'tibia', `${name} tibia`, longBone(p(0.48, -3.34, 0), p(0.48, -5.02, 0), 0.083, 0.14));
    add(`${name}-fibula`, 'fibula', `${name} fibula`, longBone(p(0.7, -3.38, -0.03), p(0.69, -5.07, -0.03), 0.037, 0.057));

    const tarsalNames = ['Calcaneus', 'Talus', 'Navicular', 'Cuboid', 'Medial cuneiform', 'Intermediate cuneiform', 'Lateral cuneiform'];
    const tarsalPositions = [[0.53, -5.15, -0.08], [0.52, -5.07, 0.1], [0.45, -5.22, 0.27], [0.68, -5.24, 0.27], [0.37, -5.25, 0.42], [0.48, -5.25, 0.44], [0.58, -5.25, 0.42]];
    tarsalNames.forEach((tarsal, i) => add(`${name}-tarsal-${i}`, 'tarsals', `${name} ${tarsal.toLowerCase()}`, [
      round(p(...tarsalPositions[i]), i === 0 ? [0.15, 0.13, 0.22] : [0.078, 0.073, 0.1]),
    ]));
    for (let digit = 0; digit < 5; digit++) {
      const x = 0.32 + digit * 0.095;
      const endZ = 0.91 - digit * 0.045;
      add(`${name}-metatarsal-${digit}`, 'metatarsals', `${name} metatarsal ${digit + 1}`, longBone(p(x + 0.03, -5.25, 0.51), p(x, -5.3, endZ), digit === 0 ? 0.038 : 0.026));
      const count = digit === 0 ? 2 : 3;
      for (let segment = 0; segment < count; segment++) {
        add(`${name}-toe-${digit}-${segment}`, 'phalanges-foot', `${name} toe ${digit + 1}, ${['proximal', count === 2 ? 'distal' : 'middle', 'distal'][segment]} phalanx`,
          longBone(p(x, -5.3, endZ + 0.035 + segment * 0.09), p(x, -5.3, endZ + 0.105 + segment * 0.09), digit === 0 ? 0.035 : 0.022));
      }
    }
  }
  return model;
}

export const skeletonModel = buildSkeleton();
