import * as THREE from 'three';
import { WALL_Z } from './constants.js';

export function createRainMaterial(aspect) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAspect: { value: aspect } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAspect;
      varying vec2 vUv;

      float hash(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }

      vec3 city(vec2 uv) {
        vec3 col = mix(vec3(0.035, 0.03, 0.03), vec3(0.008, 0.012, 0.02), smoothstep(0.0, 0.9, uv.y));
        col += vec3(0.09, 0.045, 0.012) * smoothstep(0.55, 0.0, uv.y);
        for (int layer = 0; layer < 3; layer++) {
          float fl = float(layer);
          float scale = 4.0 + fl * 3.0;
          vec2 g = uv * vec2(scale * uAspect, scale) + vec2(fl * 3.7, fl * 1.3);
          vec2 id = floor(g);
          vec2 f = fract(g) - 0.5;
          float h = hash(id + fl * 13.1);
          float lower = step(id.y, scale * 0.5);
          if (h > 0.5 && lower > 0.5) {
            vec2 off = (vec2(hash(id + 1.3), hash(id + 7.1)) - 0.5) * 0.5;
            float r = 0.32 + 0.16 * hash(id + 3.3);
            float d = length(f - off);
            // Out-of-focus disc: soft body, slightly brighter rim.
            float disk = smoothstep(r, r * 0.2, d);
            disk = disk * disk * (0.8 + 0.4 * smoothstep(r * 0.5, r * 0.9, d));
            vec3 c = h > 0.86 ? vec3(0.45, 0.62, 0.9) : (h > 0.74 ? vec3(1.0, 0.82, 0.55) : vec3(1.0, 0.5, 0.14));
            float twinkle = 0.88 + 0.12 * sin(uTime * 0.6 + h * 40.0);
            col += c * disk * (0.05 + 0.1 * hash(id + 9.0)) * (1.0 - fl * 0.25) * twinkle;
          }
        }
        return col;
      }

      void main() {
        vec2 uv = vUv;
        vec2 p = uv * vec2(uAspect, 1.0);
        vec2 offset = vec2(0.0);
        float drops = 0.0;

        // Static beads on the glass.
        vec2 g = p * 18.0;
        vec2 id = floor(g);
        vec2 f = fract(g) - 0.5;
        float h = hash(id);
        vec2 c = (vec2(hash(id + 3.1), hash(id + 5.7)) - 0.5) * 0.6;
        float r = 0.1 + 0.14 * h;
        float d = length(f - c);
        float bead = smoothstep(r, r * 0.3, d) * step(0.5, h);
        offset += (f - c) * bead * 0.09;
        drops += bead;

        // Sliding drops leaving wet trails.
        float colId = floor(p.x * 7.0);
        float ch = hash(vec2(colId, 2.0));
        float speed = 0.05 + 0.1 * ch;
        float y = fract(uv.y + uTime * speed + ch * 10.0);
        float x = fract(p.x * 7.0) - 0.5 + sin(uv.y * 24.0 + ch * 6.0) * 0.07;
        float head = smoothstep(0.16, 0.0, length(vec2(x * 1.3, (y - 0.06) * 5.0)));
        float trail = smoothstep(0.06, 0.0, abs(x)) * smoothstep(0.06, 0.5, y) * (1.0 - y) * 0.9;
        float slide = (head + trail) * step(0.25, ch);
        offset += vec2(x, -0.5) * slide * 0.05;
        drops += slide;

        vec3 colr = city(uv + offset);
        // Water catches the city light: brighter, cooler highlights on drops.
        colr += drops * vec3(0.06, 0.065, 0.075);
        colr += head * step(0.25, ch) * vec3(0.08, 0.075, 0.07);
        gl_FragColor = vec4(colr, 1.0);
      }
    `,
  });
}

export function buildWindow(m, win) {
  const group = new THREE.Group();
  const w = win.x1 - win.x0;
  const h = win.y1 - win.y0;
  const cx = (win.x0 + win.x1) / 2;
  const cy = (win.y0 + win.y1) / 2;
  const depth = 0.12;

  const rain = createRainMaterial(w / h);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), rain);
  glass.position.set(cx, cy, WALL_Z - depth + 0.02);
  group.add(glass);

  const reveal = (rw, rh, x, y, z, rot) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), m.wall);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rot[0], rot[1], 0);
    group.add(mesh);
  };
  const zMid = WALL_Z - depth / 2;
  reveal(depth, h, win.x0, cy, zMid, [0, Math.PI / 2]);
  reveal(depth, h, win.x1, cy, zMid, [0, -Math.PI / 2]);
  reveal(w, depth, cx, win.y1, zMid, [Math.PI / 2, 0]);

  const frameDepth = 0.04;
  const bar = (bw, bh, x, y) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, frameDepth), m.trim);
    mesh.position.set(x, y, WALL_Z - depth + 0.04);
    group.add(mesh);
  };
  const t = 0.035;
  bar(w, t, cx, win.y0 + t / 2);
  bar(w, t, cx, win.y1 - t / 2);
  bar(t, h, win.x0 + t / 2, cy);
  bar(t, h, win.x1 - t / 2, cy);
  bar(0.022, h, cx, cy);
  bar(w, 0.022, cx, cy + 0.06);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.025, depth + 0.06), m.trim);
  sill.position.set(cx, win.y0 - 0.012, WALL_Z - depth / 2 + 0.03);
  group.add(sill);

  // Venetian blinds, half lowered.
  const slats = 13;
  const slatMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(w - 0.02, 0.0018, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x9c968a, roughness: 0.6 }),
    slats
  );
  const mat4 = new THREE.Matrix4();
  for (let i = 0; i < slats; i++) {
    mat4.compose(
      new THREE.Vector3(cx, win.y1 - 0.03 - i * 0.022, WALL_Z - 0.03),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, 0, 0)),
      new THREE.Vector3(1, 1, 1)
    );
    slatMesh.setMatrixAt(i, mat4);
  }
  group.add(slatMesh);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, 0.012, 0.035), new THREE.MeshStandardMaterial({ color: 0x8d877b, roughness: 0.6 }));
  rail.position.set(cx, win.y1 - 0.035 - slats * 0.022, WALL_Z - 0.03);
  group.add(rail);

  return { group, rain };
}
