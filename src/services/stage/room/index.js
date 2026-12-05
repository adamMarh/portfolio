import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { createCrtScreenMaterial } from '../crtShader.js';
import { WALL_Z, NEON_PINK, NEON_CYAN, MONITOR_SCALE } from './constants.js';
import { hashStep } from './helpers.js';
import { createMaterials } from './materials.js';
import { buildShell, buildDesk } from './shell.js';
import { buildMonitor } from './monitor.js';
import { buildKeyboard, buildMouse, buildTower } from './peripherals.js';
import { buildFloppies, buildPoster } from './decor.js';
import { buildWindow } from './window.js';
import { buildNeons } from './neons.js';
import { buildRadio, drawRadioDisplay } from './radio.js';

export function createRoomScene({ desktopTexture, solarTexture }) {
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020304);
  scene.fog = new THREE.Fog(0x020304, 3.5, 7);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 30);

  const m = createMaterials();
  const win = { x0: 0.44, x1: 0.98, y0: 0.8, y1: 1.34 };

  scene.add(buildShell(m, win));
  scene.add(buildDesk(m));

  const screenMaterial = createCrtScreenMaterial({ desktopTexture, solarTexture });
  const monitor = buildMonitor(m, screenMaterial);
  scene.add(monitor.group);
  scene.add(buildKeyboard(m));
  scene.add(buildMouse(m));
  const tower = buildTower(m);
  scene.add(tower.group);
  scene.add(buildFloppies());
  scene.add(buildPoster());
  const windowParts = buildWindow(m, win);
  scene.add(windowParts.group);
  const radio = buildRadio(m);
  scene.add(radio.group);
  const neons = buildNeons();
  scene.add(neons.hello.group, neons.world.group, neons.saturn.group, neons.standoffs);

  // Monitor cables down the back of the desk.
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.95, -0.6),
    new THREE.Vector3(0.02, 0.8, -0.63),
    new THREE.Vector3(-0.05, 0.6, -0.64),
    new THREE.Vector3(-0.2, 0.3, -0.645),
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 30, 0.006, 6), m.cable));

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0x1b2a33, 0x080605, 0.35));

  // In front of the bezel, so it lights the desk and keyboard, not the recess walls.
  const screenLight = new THREE.RectAreaLight(0x9fb6ff, 6, 0.3, 0.23);
  monitor.screen.add(screenLight);
  screenLight.position.set(0, 0, 0.04);
  screenLight.rotation.y = Math.PI; // area lights emit along their local -Z


  const neonRedLight = new THREE.PointLight(NEON_PINK, 0.75, 3, 2);
  neonRedLight.position.set(-0.42, 1.49, WALL_Z + 0.16);
  scene.add(neonRedLight);

  const neonCyanLight = new THREE.PointLight(NEON_CYAN, 0.5, 3, 2);
  neonCyanLight.position.set(0.7, 1.55, WALL_Z + 0.16);
  scene.add(neonCyanLight);

  const windowLight = new THREE.RectAreaLight(0x5b8fd6, 1.6, win.x1 - win.x0, win.y1 - win.y0);
  windowLight.position.set((win.x0 + win.x1) / 2, (win.y0 + win.y1) / 2, WALL_Z - 0.05);
  windowLight.lookAt(windowLight.position.x, windowLight.position.y, 2);
  scene.add(windowLight);

  // Soft fill from behind the visitor so object fronts read.
  const fill = new THREE.PointLight(0xffc8a0, 0.9, 4, 2);
  fill.position.set(0, 1.25, 1.45);
  scene.add(fill);

  const interactive = [monitor.screen, monitor.group];

  // ---------- flicker ----------
  const rng = Math.random;
  const worldTube = { burstUntil: 0, nextBurst: 2.5 + rng() * 3 };
  const saturnTube = { dipUntil: 0, nextDip: 8 + rng() * 6 };
  let hddLevel = 0;

  let radioLevel = 0;
  const pressed = new Map();
  function pressRadioButton(action) {
    pressed.set(action, performance.now());
  }

  function update(dt, et, { loading = false, power = 1, screenBright = 1, reducedMotion = false, computerOn = true, radioInfo = null } = {}) {
    if (radioInfo) {
      radioLevel += ((radioInfo.level || 0) - radioLevel) * Math.min(1, dt * 18);
      drawRadioDisplay(radio, { ...radioInfo, level: radioLevel }, et);
      const radioOn = radioInfo.status === 'playing' || radioInfo.status === 'pending';
      radio.ledMat.color.setHex(0xff3b2f).multiplyScalar(radioOn ? 1.6 : 0.08);
      // The toggle key shows what pressing it will do.
      radio.buttons[0].material.map = radioOn ? radio.keyTextures.pause : radio.keyTextures.play;
      const bounce = reducedMotion ? 1 : 1 + radioLevel * 0.035;
      radio.grilles.forEach((g) => g.scale.setScalar(bounce));
    }
    const now = performance.now();
    radio.buttons.forEach((b) => {
      // A press flashes the key brighter, then it settles back.
      const at = pressed.get(b.userData.radioAction);
      const flash = at ? Math.max(0, 1 - (now - at) / 220) : 0;
      b.material.color.copy(radio.keyBase).multiplyScalar(1 + flash * 0.9);
    });

    windowParts.rain.uniforms.uTime.value = et;
    screenMaterial.uniforms.uTime.value = et;

    let helloLevel = 1;
    let worldLevel = 1;
    let saturnLevel = 1;
    if (!reducedMotion) {
      helloLevel = 0.96 + 0.04 * hashStep(et, 30, 1);
      if (et > worldTube.nextBurst && et > worldTube.burstUntil) {
        worldTube.burstUntil = et + 0.4 + rng() * 0.6;
        worldTube.nextBurst = worldTube.burstUntil + 4 + rng() * 7;
      }
      worldLevel = et < worldTube.burstUntil
        ? (hashStep(et, 16, 2) > 0.45 ? 1 : 0.04 + hashStep(et, 40, 3) * 0.2)
        : 0.95 + 0.05 * hashStep(et, 24, 4);
      if (et > saturnTube.nextDip && et > saturnTube.dipUntil) {
        saturnTube.dipUntil = et + 0.12 + rng() * 0.1;
        saturnTube.nextDip = saturnTube.dipUntil + 9 + rng() * 8;
      }
      saturnLevel = et < saturnTube.dipUntil ? 0.35 : 0.92 + 0.05 * Math.sin(et * 2.1) + 0.03 * hashStep(et, 50, 5);
    }

    neons.hello.glowMat.color.copy(neons.hello.base).multiplyScalar(helloLevel);
    neons.world.glowMat.color.copy(neons.world.base).multiplyScalar(worldLevel);
    neons.saturn.glowMat.color.copy(neons.saturn.base).multiplyScalar(saturnLevel);
    neonRedLight.intensity = 0.75 * (helloLevel * 0.5 + worldLevel * 0.5);
    neonCyanLight.intensity = 0.5 * saturnLevel;

    // Drive LED chatters while the program loads, otherwise blinks now and then.
    const target = loading ? (hashStep(et, 22, 6) > 0.4 ? 1 : 0) : (hashStep(et, 3, 7) > 0.93 ? 1 : 0);
    hddLevel += (target - hddLevel) * Math.min(1, dt * 30);
    tower.hddLed.color.setHex(0xffa529).multiplyScalar(computerOn ? 0.15 + hddLevel * 2.3 : 0.05);
    // Power LEDs follow the machine: dark until it boots.
    const ledLevel = computerOn ? 2.3 : 0.06;
    monitor.ledMat.color.setHex(0x46ff7a).multiplyScalar(ledLevel);
    tower.powerLed.color.setHex(0x46ff7a).multiplyScalar(ledLevel);

    screenLight.intensity = 6 * power * screenBright;
  }

  // World-space frame of the visible picture on the glass, for the camera dive.
  function getScreenFrame() {
    monitor.screen.updateWorldMatrix(true, false);
    const center = new THREE.Vector3(0, 0, 0.014).applyMatrix4(monitor.screen.matrixWorld);
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(monitor.screen.matrixWorld);
    return { center, normal, halfW: (0.33 / 2 / 1.16) * MONITOR_SCALE, halfH: (0.255 / 2 / 1.16) * MONITOR_SCALE };
  }

  // Portrait screens cannot hold 1.6 m of wall without showing the floor, so the
  // two signs gather closer together above the desk there.
  const LAYOUTS = {
    landscape: { hello: [-0.42, 1.56], world: [-0.42, 1.42], saturn: [0.7, 1.55] },
    portrait: { hello: [-0.22, 1.62], world: [-0.22, 1.48], saturn: [0.43, 1.63] },
  };
  function setLayout(name) {
    const l = LAYOUTS[name] || LAYOUTS.landscape;
    neons.hello.group.position.set(l.hello[0], l.hello[1], WALL_Z + 0.03);
    neons.world.group.position.set(l.world[0], l.world[1], WALL_Z + 0.03);
    neons.saturn.group.position.set(l.saturn[0], l.saturn[1], WALL_Z + 0.03);
    neonRedLight.position.set(l.hello[0], (l.hello[1] + l.world[1]) / 2, WALL_Z + 0.16);
    neonCyanLight.position.set(l.saturn[0], l.saturn[1], WALL_Z + 0.16);
  }

  return {
    scene,
    camera,
    setLayout,
    screenMaterial,
    interactive,
    radioButtons: radio.buttons,
    pressRadioButton,
    screenMesh: monitor.screen,
    getScreenFrame,
    update,
  };
}
