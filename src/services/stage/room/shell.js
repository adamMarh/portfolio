import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { WALL_Z, ROOM_X } from './constants.js';

export function buildShell(m, window) {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(-ROOM_X, 0);
  shape.lineTo(ROOM_X, 0);
  shape.lineTo(ROOM_X, 2.5);
  shape.lineTo(-ROOM_X, 2.5);
  shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(window.x0, window.y0);
  hole.lineTo(window.x0, window.y1);
  hole.lineTo(window.x1, window.y1);
  hole.lineTo(window.x1, window.y0);
  hole.closePath();
  shape.holes.push(hole);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(shape), m.wall);
  back.position.z = WALL_Z;
  m.wall.map.repeat.set(0.75, 0.75);
  group.add(back);

  const sideGeo = new THREE.PlaneGeometry(2.8, 2.5);
  const left = new THREE.Mesh(sideGeo, m.wall);
  left.rotation.y = Math.PI / 2;
  left.position.set(-ROOM_X, 1.25, WALL_Z + 1.4);
  group.add(left);
  const right = left.clone();
  right.rotation.y = -Math.PI / 2;
  right.position.x = ROOM_X;
  group.add(right);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), m.carpet);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, WALL_Z + 1.4);
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), m.ceiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 2.5, WALL_Z + 1.4);
  group.add(ceiling);

  return group;
}

// ---------- desk ----------

export function buildDesk(m) {
  const group = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(1.56, 0.035, 0.74, 2, 0.006), m.wood);
  top.position.set(0, 0.7325, -0.25);
  group.add(top);
  [-0.76, 0.76].forEach((x) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.715, 0.7), m.wood);
    side.position.set(x, 0.3575, -0.27);
    group.add(side);
  });
  const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 0.02), m.wood);
  modesty.position.set(0, 0.5, -0.6);
  group.add(modesty);
  return group;
}
