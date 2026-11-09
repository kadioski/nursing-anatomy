import test from 'node:test';
import assert from 'node:assert/strict';
import { bones } from '../src/data/bones.js';
import { skeletonModel } from '../src/features/skeletal/skeletonModel.js';

test('every selectable 3D structure links to complete educational content', () => {
  assert.equal(new Set(skeletonModel.map((bone) => bone.key)).size, skeletonModel.length);
  assert.deepEqual(new Set(skeletonModel.map((bone) => bone.id)), new Set(bones.map((bone) => bone.id)));
  for (const bone of skeletonModel) {
    assert.ok(bone.label && bone.parts.length, bone.key);
    for (const part of bone.parts) {
      if (part.type === 'round') {
        assert.ok(part.scale.every((n) => Number.isFinite(n) && n > 0));
        assert.ok(part.position.every(Number.isFinite));
      } else if (part.type === 'curve') {
        assert.ok(part.radius > 0 && part.points.length >= 2);
        assert.ok(part.points.flat().every(Number.isFinite));
        for (let i = 1; i < part.points.length; i++) assert.notDeepEqual(part.points[i], part.points[i - 1]);
      } else {
        assert.equal(part.type, 'plate');
        assert.ok(part.depth > 0 && part.outline.length >= 3);
        assert.ok(part.outline.flat().every(Number.isFinite));
      }
    }
  }
});

test('3D skeleton includes 12 rib pairs, 24 vertebrae and complete hand/foot groups', () => {
  const count = (id) => skeletonModel.filter((bone) => bone.id === id).length;
  assert.equal(count('ribs'), 24);
  assert.equal(count('vertebral-column'), 24);
  assert.equal(count('carpals'), 16);
  assert.equal(count('metacarpals'), 10);
  assert.equal(count('phalanges-hand'), 28);
  assert.equal(count('tarsals'), 14);
  assert.equal(count('metatarsals'), 10);
  assert.equal(count('phalanges-foot'), 28);
  for (const id of ['clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'pelvis', 'femur', 'patella', 'tibia', 'fibula']) assert.equal(count(id), 2, id);
});
