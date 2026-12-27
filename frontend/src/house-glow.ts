/**
 * Light that spills from the lit fixtures onto the 3D house, plus a soft halo
 * around each one. Real three.js lights would cost a lighting pass each and
 * don't touch the hologram's unlit material, so this adds one small loop to
 * whatever material a part already has. A long fixture (a roof strip) counts
 * as a line, so it lights the wall evenly instead of in one spot.
 */
import type * as THREE from "three";

/** More lit fixtures than this: evenly spread ones are used. */
const MAX_GLOWS = 40;
/** Shares of the house's size. */
const SPILL_REACH = 0.15;
const SPILL_CORE = 0.022;
const HALO_RADIUS = 0.032;
const SAMPLED_POINTS = 400;

export interface GlowSource {
  from: THREE.Vector3;
  to: THREE.Vector3;
  color: THREE.Color;
  /** 0 to 1: how bright the light is turned up. */
  strength: number;
}

const HALO_VERTEX = `
uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uRadius;
varying vec2 vAt;
varying float vLength;
void main() {
  vec3 a = (viewMatrix * vec4(uFrom, 1.0)).xyz;
  vec3 b = (viewMatrix * vec4(uTo, 1.0)).xyz;
  vec2 along = b.xy / max(-b.z, 0.001) - a.xy / max(-a.z, 0.001);
  vec2 dir = length(along) > 0.0001 ? normalize(along) : vec2(1.0, 0.0);
  vec3 at = position.x < 0.0 ? a : b;
  at.xy += (dir * position.x + vec2(-dir.y, dir.x) * position.y) * uRadius;
  vLength = length(b.xy - a.xy);
  vAt = vec2(position.x < 0.0 ? -uRadius : vLength + uRadius, position.y * uRadius);
  // Toward the camera, or the wall behind the fixture would cut it in half.
  at *= 1.0 - uRadius / max(length(at), uRadius * 2.0);
  gl_Position = projectionMatrix * vec4(at, 1.0);
}`;

const HALO_FRAGMENT = `
uniform vec3 uColor;
uniform float uRadius;
uniform float uPower;
varying vec2 vAt;
varying float vLength;
void main() {
  float away = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLength), vAt.y)) / uRadius;
  float soft = 1.0 - min(away, 1.0);
  gl_FragColor = vec4(uColor, soft * soft * uPower);
  #include <colorspace_fragment>
}`;

const SPILL_PARS = `
uniform int uGlowCount;
uniform vec3 uGlowFrom[${MAX_GLOWS}];
uniform vec3 uGlowTo[${MAX_GLOWS}];
uniform vec3 uGlowColor[${MAX_GLOWS}];
uniform float uGlowReach;
uniform float uGlowCore;
uniform float uGlowTint;
uniform float uGlowDay;
varying vec3 vGlowAt;
`;

/** For models whose colors ignore the scene's lights: brighter by day without
 * burning out what's already bright, dim and bluish at night. */
const SKY = `
vec3 glowSunny = 1.0 - pow(1.0 - clamp(outgoingLight, 0.0, 1.0), vec3(2.3, 2.2, 1.95));
outgoingLight = mix(outgoingLight * vec3(0.5, 0.56, 0.74), glowSunny, uGlowDay);
`;

const SPILL = `
if (uGlowCount > 0) {
  vec3 glowNormal = normalize(cross(dFdx(vGlowAt), dFdy(vGlowAt)));
  if (dot(glowNormal, cameraPosition - vGlowAt) < 0.0) glowNormal = -glowNormal;
  vec3 spill = vec3(0.0);
  for (int i = 0; i < ${MAX_GLOWS}; i++) {
    if (i >= uGlowCount) break;
    vec3 along = uGlowTo[i] - uGlowFrom[i];
    float t = clamp(dot(vGlowAt - uGlowFrom[i], along) / max(dot(along, along), 1e-6), 0.0, 1.0);
    vec3 toLight = uGlowFrom[i] + along * t - vGlowAt;
    float far = length(toLight);
    if (far >= uGlowReach) continue;
    float fade = 1.0 - far / uGlowReach;
    // Fixtures sit right on the wall, so light that only grazes it counts too.
    float facing = clamp(dot(glowNormal, toLight / max(far, 1e-5)) * 0.65 + 0.45, 0.0, 1.0);
    spill += uGlowColor[i] * fade * fade * facing / (1.0 + far / uGlowCore * 0.35);
  }
  float most = max(spill.r, max(spill.g, spill.b));
  if (most > 0.001) {
    if (uGlowTint > 0.5) {
      // On paper, adding light would only make white whiter: tint it.
      float tone = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
      outgoingLight = mix(outgoingLight, spill / most * (0.3 + 0.7 * tone), min(most * 1.3, 0.8));
    } else {
      // The wall's own color gives way a little, or red turns pink on it.
      outgoingLight = outgoingLight * (1.0 - min(most * 1.1, 0.62)) + spill * (0.16 + diffuseColor.rgb * 1.3);
    }
  }
}
`;

export class HouseGlow {
  private _uniforms: Record<string, THREE.IUniform>;
  private _halos: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  private _shape: THREE.PlaneGeometry;
  private _haloRadius: number;

  constructor(
    private _three: typeof THREE,
    private _scene: THREE.Scene,
    houseSize: number,
    private _onPaper: boolean,
  ) {
    const vectors = () => Array.from({ length: MAX_GLOWS }, () => new _three.Vector3());
    this._uniforms = {
      uGlowCount: { value: 0 },
      uGlowFrom: { value: vectors() },
      uGlowTo: { value: vectors() },
      uGlowColor: { value: Array.from({ length: MAX_GLOWS }, () => new _three.Color()) },
      uGlowReach: { value: houseSize * SPILL_REACH },
      uGlowCore: { value: houseSize * SPILL_CORE },
      uGlowTint: { value: _onPaper ? 1 : 0 },
      uGlowDay: { value: 0 },
    };
    this._shape = new _three.PlaneGeometry(2, 2);
    this._haloRadius = houseSize * HALO_RADIUS;
  }

  /** 0 is night, 1 is day. */
  set day(day: number) {
    this._uniforms.uGlowDay.value = day;
  }

  /** Lets light fall on everything made of these materials. `ownSky` is for
   * looks where the model keeps its own materials. */
  light(meshes: THREE.Mesh[], ownSky: boolean): void {
    const materials = new Set(meshes.flatMap((mesh) => mesh.material));
    for (const material of materials) {
      const unlit = ownSky && (material as THREE.MeshBasicMaterial).isMeshBasicMaterial === true;
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, this._uniforms);
        shader.vertexShader = `varying vec3 vGlowAt;\n${shader.vertexShader}`.replace(
          "#include <project_vertex>",
          `#include <project_vertex>
          vec4 glowAt = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            glowAt = instanceMatrix * glowAt;
          #endif
          vGlowAt = (modelMatrix * glowAt).xyz;`,
        );
        shader.fragmentShader = (SPILL_PARS + shader.fragmentShader).replace(
          "#include <opaque_fragment>",
          `${unlit ? SKY : ""}${SPILL}\n#include <opaque_fragment>`,
        );
      };
      material.customProgramCacheKey = () => (unlit ? "chromacal-glow-sky" : "chromacal-glow");
      material.needsUpdate = true;
    }
  }

  /** `power` 1 is normal, 0 is none. */
  show(sources: GlowSource[], power: number): void {
    let lit = power > 0 ? sources.filter((source) => source.strength > 0) : [];
    let share = 1;
    if (lit.length > MAX_GLOWS) {
      share = Math.min(2, lit.length / MAX_GLOWS);
      const all = lit;
      lit = Array.from({ length: MAX_GLOWS }, (_, i) => all[Math.floor((i * all.length) / MAX_GLOWS)]);
    }
    this._uniforms.uGlowCount.value = lit.length;
    lit.forEach((source, i) => {
      this._uniforms.uGlowFrom.value[i].copy(source.from);
      this._uniforms.uGlowTo.value[i].copy(source.to);
      this._uniforms.uGlowColor.value[i].copy(source.color).multiplyScalar(source.strength * power * share);
      const halo = (this._halos[i] ??= this._makeHalo());
      halo.visible = true;
      const { uniforms } = halo.material;
      uniforms.uFrom.value.copy(source.from);
      uniforms.uTo.value.copy(source.to);
      uniforms.uColor.value.copy(source.color);
      uniforms.uPower.value = Math.min(1, 0.34 * source.strength * power);
    });
    for (const halo of this._halos.slice(lit.length)) halo.visible = false;
  }

  private _makeHalo(): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
    const THREE = this._three;
    const halo = new THREE.Mesh(
      this._shape,
      new THREE.ShaderMaterial({
        uniforms: {
          uFrom: { value: new THREE.Vector3() },
          uTo: { value: new THREE.Vector3() },
          uColor: { value: new THREE.Color() },
          uRadius: { value: this._haloRadius },
          uPower: { value: 0 },
        },
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: this._onPaper ? THREE.NormalBlending : THREE.AdditiveBlending,
      }),
    );
    halo.frustumCulled = false; // the shader places it
    halo.renderOrder = 10;
    this._scene.add(halo);
    return halo;
  }
}

/** A fixture as a line down its middle: a strip is long, a lantern is nearly
 * a point. */
export function fixtureLine(three: typeof THREE, mesh: THREE.Mesh): { from: THREE.Vector3; to: THREE.Vector3 } {
  mesh.updateWorldMatrix(true, false);
  const spots = mesh.geometry.getAttribute("position");
  const step = Math.max(1, Math.floor(spots.count / SAMPLED_POINTS));
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < spots.count; i += step) {
    points.push(new three.Vector3().fromBufferAttribute(spots, i).applyMatrix4(mesh.matrixWorld));
  }
  const middle = new three.Box3().setFromPoints(points).getCenter(new three.Vector3());
  const farthest = (from: THREE.Vector3) =>
    points.reduce((best, p) => (p.distanceToSquared(from) > best.distanceToSquared(from) ? p : best), points[0] ?? from);
  const end = farthest(middle);
  const along = farthest(end).clone().sub(end);
  const length = along.length();
  if (!(length > 0)) return { from: middle, to: middle.clone() };
  along.divideScalar(length);
  let thick = 0;
  for (const p of points) {
    const off = p.clone().sub(middle);
    thick = Math.max(thick, off.addScaledVector(along, -off.dot(along)).length());
  }
  const half = Math.max(0, length / 2 - thick);
  return {
    from: middle.clone().addScaledVector(along, -half),
    to: middle.clone().addScaledVector(along, half),
  };
}
