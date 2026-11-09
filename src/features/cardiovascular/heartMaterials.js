import { Color, DoubleSide, MeshPhysicalMaterial } from 'three';

// Artistic tissue approximations, not sampled histology. No UVs or downloaded
// textures are needed; source geometry and supplied normals stay intact.
const tissues = {
  muscle: { color: '#863e3a', roughness: 0.61, clearcoat: 0.12, variation: 0.18, relief: 0.0025 },
  artery: { color: '#a36454', roughness: 0.5, clearcoat: 0.16, variation: 0.12, relief: 0.0015 },
  vein: { color: '#76535a', roughness: 0.56, clearcoat: 0.13, variation: 0.13, relief: 0.0015 },
  valve: { color: '#d6bea0', roughness: 0.66, clearcoat: 0.08, variation: 0.09, relief: 0.001 },
  lung: { color: '#ad8382', roughness: 0.83, clearcoat: 0.03, variation: 0.13, relief: 0.002 },
};

const tissueNoise = `
  varying vec3 vTissuePosition;
  uniform float tissueVariation;
  uniform float tissueRelief;
  float tissueHash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.13, 0.37, 0.71));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float tissueNoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(tissueHash(i), tissueHash(i + vec3(1,0,0)), f.x),
                   mix(tissueHash(i + vec3(0,1,0)), tissueHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(tissueHash(i + vec3(0,0,1)), tissueHash(i + vec3(1,0,1)), f.x),
                   mix(tissueHash(i + vec3(0,1,1)), tissueHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
`;

export function createHeartMaterial(structure, sourceName) {
  const coronaryVein = structure.id === 'coronary-vessels' && /vein|sinus/i.test(sourceName);
  const venous = structure.id === 'vena-cava' || structure.id === 'pulmonary-veins' || coronaryVein;
  const tissue = tissues[structure.id.endsWith('-valve') ? 'valve' : structure.id === 'lungs' ? 'lung' : structure.group === 'Chambers' ? 'muscle' : venous ? 'vein' : 'artery'];
  const material = new MeshPhysicalMaterial({
    color: tissue.color, roughness: tissue.roughness, metalness: 0,
    clearcoat: tissue.clearcoat, clearcoatRoughness: 0.48,
    ior: 1.38, envMapIntensity: 0.12, side: DoubleSide, clipShadows: true,
  });
  if (structure.id === 'left-ventricle') material.color.multiplyScalar(0.92);
  if (structure.id === 'right-atrium') material.color.lerp(new Color('#a3675c'), 0.22);
  material.userData.anatomicalColor = material.color.clone();
  material.userData.educationalColor = new Color(coronaryVein ? '#697cac' : structure.color);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tissueVariation = { value: tissue.variation };
    shader.uniforms.tissueRelief = { value: tissue.relief };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTissuePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTissuePosition = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${tissueNoise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tissueMottle = tissueNoise(vTissuePosition * 2.1);
        float tissueGrain = tissueNoise(vTissuePosition * 18.0);
        diffuseColor.rgb *= 1.0 + (tissueMottle - 0.5) * tissueVariation;
        diffuseColor.rgb *= mix(vec3(0.94, 0.97, 1.0), vec3(1.04, 1.0, 0.96), tissueMottle);
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (tissueMottle - 0.5) * 0.16 + (tissueGrain - 0.5) * 0.08, 0.32, 0.92);
      `)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // UV-independent, restrained bump normal from screen derivatives.
        vec3 tissueDx = dFdx(-vViewPosition), tissueDy = dFdy(-vViewPosition);
        vec3 tissueR1 = cross(tissueDy, normal), tissueR2 = cross(normal, tissueDx);
        float tissueDet = dot(tissueDx, tissueR1);
        float tissueHeight = tissueGrain * tissueRelief;
        vec3 tissueGradient = sign(tissueDet) * (dFdx(tissueHeight) * tissueR1 + dFdy(tissueHeight) * tissueR2);
        normal = normalize(abs(tissueDet) * normal - tissueGradient);
      `);
  };
  material.customProgramCacheKey = () => 'heart-tissue-v1';
  return material;
}
