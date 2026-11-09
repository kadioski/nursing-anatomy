import { Vector3 } from 'three';

// Fit source vertices rather than empty bounding-box corners. Include depth
// in the perspective fit so vessel tips are not cropped.
export function fitHeartDistance(points, center, aspect, fov, direction = new Vector3(0, 0, 1)) {
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), direction).normalize();
  const up = new Vector3().crossVectors(direction, right).normalize();
  const tangent = Math.tan(fov * Math.PI / 360);
  let distance = 1.5;
  const relative = new Vector3();
  for (const point of points) {
    relative.copy(point).sub(center);
    const depth = relative.dot(direction);
    distance = Math.max(distance, depth + Math.abs(relative.dot(up)) / tangent * 1.1, depth + Math.abs(relative.dot(right)) / (tangent * aspect) * 1.1);
  }
  return distance;
}
