import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MONITOR_SCALE } from './constants.js';
import { canvasTexture, contactShadow, roundedRectPath } from './helpers.js';

export function buildMonitor(m, screenMaterial) {
  const group = new THREE.Group();
  group.position.set(0.11, 0.75, -0.38);
  group.rotation.y = -0.06;
  group.scale.setScalar(MONITOR_SCALE);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.022, 40), m.plastic);
  base.scale.z = 0.85;
  base.position.y = 0.011;
  group.add(base);
  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.05, 0.13, 2, 0.01), m.plasticDark);
  neck.position.y = 0.045;
  group.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.255;
  group.add(head);

  // Housing, tapered toward the back like a real tube.
  const housingGeo = new THREE.BoxGeometry(0.385, 0.355, 0.4, 1, 1, 1);
  const pos = housingGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) < 0) {
      pos.setX(i, pos.getX(i) * 0.6);
      pos.setY(i, pos.getY(i) * 0.6 - 0.02);
    }
  }
  housingGeo.computeVertexNormals();
  const housing = new THREE.Mesh(housingGeo, m.plastic);
  housing.position.z = -0.01;
  head.add(housing);

  // Bezel with the screen opening.
  const outer = roundedRectPath(new THREE.Shape(), 0.4, 0.37, 0.022);
  outer.holes.push(roundedRectPath(new THREE.Path(), 0.312, 0.238, 0.014, 0, 0.018));
  const bezelGeo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 10,
  });
  const bezel = new THREE.Mesh(bezelGeo, m.plastic);
  bezel.position.z = 0.19;
  head.add(bezel);

  // Dark tube surround visible in the recess.
  const surround = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.27), new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.4 }));
  surround.position.set(0, 0.018, 0.2);
  head.add(surround);

  // Curved glass.
  const glassGeo = new THREE.PlaneGeometry(0.33, 0.255, 48, 36);
  const gp = glassGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i) / 0.165;
    const y = gp.getY(i) / 0.1275;
    gp.setZ(i, 0.014 * (1 - 0.5 * x * x - 0.5 * y * y));
  }
  glassGeo.computeVertexNormals();
  const screen = new THREE.Mesh(glassGeo, screenMaterial);
  screen.position.set(0, 0.018, 0.205);
  head.add(screen);

  // Front details: power LED, button, knobs, badge.
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x46ff7a).multiplyScalar(2.2) });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.003), ledMat);
  led.position.set(0.156, -0.152, 0.228);
  head.add(led);
  const button = new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.012, 0.008, 2, 0.002), m.plasticDark);
  button.position.set(0.122, -0.152, 0.226);
  head.add(button);
  [-0.155, -0.128].forEach((x) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 16), m.plasticDark);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(x, -0.152, 0.227);
    head.add(knob);
  });
  const badgeTex = canvasTexture(256, 48, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(70,62,48,0.85)';
    g.font = '700 30px Orbitron, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('AM · VGA 15', w / 2, h / 2 + 2);
  });
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.014), new THREE.MeshStandardMaterial({ map: badgeTex, transparent: true, roughness: 0.6 }));
  badge.position.set(0, -0.152, 0.2275);
  head.add(badge);

  const shadow = contactShadow(0.34, 0.32, 0.7);
  shadow.position.set(0, 0.001, 0);
  group.add(shadow);

  return { group, screen, ledMat };
}
