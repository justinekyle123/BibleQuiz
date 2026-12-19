import * as THREE from 'three';
import type { AvatarConfig } from './types';

export interface BuiltAvatarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  haloMesh?: THREE.Object3D;
  wingsGroup?: THREE.Group;
  doveGroup?: THREE.Group;
  lanternGlow?: THREE.Mesh;
  pedestalGlow?: THREE.Mesh;
  hasRightHandProp: boolean;
  dispose: () => void;
}

function createSubtleFabricTexture(baseHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < size; y += 8) {
      ctx.fillRect(0, y, size, 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.055)';
    for (let x = 0; x < size; x += 8) {
      ctx.fillRect(x, 0, 2, size);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 4; y < size; y += 16) {
      for (let x = 4; x < size; x += 16) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createPedestalTexture(baseHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,0.26)');
    grad.addColorStop(0.62, 'rgba(255,255,255,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(244,196,78,0.32)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle 8-point compass ticks on pedestal top
    ctx.strokeStyle = 'rgba(244,196,78,0.26)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r1 = i % 2 === 0 ? size * 0.27 : size * 0.32;
      const r2 = size * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShadowBlobTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(10,6,28,0.54)');
    grad.addColorStop(0.58, 'rgba(10,6,28,0.2)');
    grad.addColorStop(1, 'rgba(10,6,28,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAvatarRig(
  config: AvatarConfig,
  options?: { includePedestal?: boolean; maxAnisotropy?: number },
): BuiltAvatarRig {
  const includePedestal = options?.includePedestal ?? true;
  const maxAnisotropy = options?.maxAnisotropy ?? 4;

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = maxAnisotropy;
    textures.push(t);
    return t;
  };

  const makeShadow = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const root = new THREE.Group();

  // Shared PBR Materials with deliberate roughness / metalness contrast
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: config.skinTone,
      roughness: 0.56,
      metalness: 0.02,
    }),
  );

  const fabricTex = trackTex(createSubtleFabricTexture(config.outfitColor));
  const outfitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: fabricTex,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );

  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: config.accentColor,
      roughness: 0.46,
      metalness: 0.16,
    }),
  );

  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      roughness: 0.22,
      metalness: 0.9,
    }),
  );

  const silverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8e0ea,
      roughness: 0.2,
      metalness: 0.92,
    }),
  );

  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: config.hairColor,
      roughness: 0.72,
      metalness: 0.06,
    }),
  );

  const bootMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b3222,
      roughness: 0.72,
      metalness: 0.05,
    }),
  );

  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261a12,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const darkEyeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161224,
      roughness: 0.12,
      metalness: 0.1,
    }),
  );

  const whiteGlossMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.0,
      emissive: 0xffffff,
      emissiveIntensity: 0.15,
    }),
  );

  const blushMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf28b82,
      roughness: 0.85,
      transparent: true,
      opacity: 0.42,
    }),
  );

  const whiteFeatherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfaf8f5,
      roughness: 0.58,
      metalness: 0.02,
    }),
  );

  const ivoryFeatherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xefe9de,
      roughness: 0.65,
      metalness: 0.02,
    }),
  );

  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c4a26,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );

  // Pedestal base sitting flush at y = 0
  let floorY = 0;
  let pedestalGlow: THREE.Mesh | undefined;
  if (includePedestal) {
    const pedTex = trackTex(createPedestalTexture(config.pedestalColor));
    const pedTopMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: pedTex,
        roughness: 0.4,
        metalness: 0.18,
      }),
    );
    const pedSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: config.pedestalColor,
        roughness: 0.54,
        metalness: 0.14,
      }),
    );

    const lowerBase = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.12, 1.26, 0.22, 48)), pedSideMat),
    );
    lowerBase.position.y = 0.11;
    root.add(lowerBase);

    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: config.accentColor,
        emissive: config.accentColor,
        emissiveIntensity: 0.6,
        roughness: 0.25,
        metalness: 0.35,
      }),
    );
    pedestalGlow = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.24, 0.022, 12, 64)),
      glowMat,
    );
    pedestalGlow.rotation.x = Math.PI / 2;
    pedestalGlow.position.y = 0.022;
    root.add(pedestalGlow);

    const trimRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.06, 0.04, 16, 64)),
      goldMat,
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.235;
    root.add(trimRing);

    const upperDeck = makeShadow(
      new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.98, 1.04, 0.14, 48)),
        [pedSideMat, pedTopMat, pedSideMat],
      ),
    );
    upperDeck.position.y = 0.29;
    root.add(upperDeck);

    // Subtle 4 decorative gold studs around the pedestal rim
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const stud = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), goldMat);
      stud.position.set(Math.cos(a) * 1.15, 0.12, Math.sin(a) * 1.15);
      root.add(stud);
    }

    floorY = 0.36;

    // Soft contact shadow directly on top of pedestal
    const shadowTex = trackTex(createShadowBlobTexture());
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.18, 1.18)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = floorY + 0.008;
    root.add(shadowPlane);
  }

  // Character Body Group (pivoted at feet bottom-center)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = floorY;
  root.add(bodyGroup);

  // Feet, soles & legs
  [-0.19, 0.19].forEach((x) => {
    const leg = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.095, 0.34, 18)), bootMat),
    );
    leg.position.set(x, 0.2, 0);
    bodyGroup.add(leg);

    const sole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.132, 0.138, 0.04, 18)), soleMat);
    sole.scale.set(1, 1, 1.38);
    sole.position.set(x, 0.02, 0.05);
    bodyGroup.add(sole);

    const shoe = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 18, 14)), bootMat),
    );
    shoe.scale.set(1, 0.62, 1.38);
    shoe.position.set(x, 0.08, 0.05);
    bodyGroup.add(shoe);

    const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.04, 0.04)), goldMat);
    buckle.position.set(x, 0.125, 0.15);
    bodyGroup.add(buckle);
  });

  // Torso / Outfit silhouette variants
  const isLongRobe =
    config.outfitStyle === 'robe' ||
    config.outfitStyle === 'royal' ||
    config.outfitStyle === 'scholar';

  if (isLongRobe) {
    const skirt = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.48, 0.62, 28)), outfitMat),
    );
    skirt.position.y = 0.5;
    bodyGroup.add(skirt);

    const hem = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.47, 0.034, 12, 36)),
      config.outfitStyle === 'royal' ? goldMat : accentMat,
    );
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.21;
    bodyGroup.add(hem);

    if (config.outfitStyle === 'royal') {
      const upperHem = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.445, 0.016, 10, 36)),
        accentMat,
      );
      upperHem.rotation.x = Math.PI / 2;
      upperHem.position.y = 0.27;
      bodyGroup.add(upperHem);
    }
  } else {
    const tunicSkirt = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.3, 0.39, 0.34, 24)), outfitMat),
    );
    tunicSkirt.position.y = 0.48;
    bodyGroup.add(tunicSkirt);

    const tunicTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.382, 0.02, 10, 32)),
      config.outfitStyle === 'armor' ? goldMat : accentMat,
    );
    tunicTrim.rotation.x = Math.PI / 2;
    tunicTrim.position.y = 0.325;
    bodyGroup.add(tunicTrim);
  }

  // Main upper torso
  const torsoMat = config.outfitStyle === 'armor' ? silverMat : outfitMat;
  const torso = makeShadow(
    new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.31, 0.38, 12, 24)), torsoMat),
  );
  torso.scale.set(1.06, 1, 0.86);
  torso.position.y = 0.86;
  bodyGroup.add(torso);

  // Waist belt & buckle
  const belt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.33, 0.34, 0.1, 28)),
    config.outfitStyle === 'armor' ? bootMat : accentMat,
  );
  belt.scale.set(1.05, 1, 0.88);
  belt.position.y = 0.64;
  bodyGroup.add(belt);

  const beltBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.11, 0.05)), goldMat);
  beltBuckle.position.set(0, 0.64, 0.29);
  bodyGroup.add(beltBuckle);

  // Outfit-specific accent details
  if (config.outfitStyle === 'royal' || config.outfitStyle === 'scholar') {
    const stole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.6, 0.06)), accentMat);
    stole.position.set(0, 0.78, 0.25);
    bodyGroup.add(stole);
    if (config.outfitStyle === 'royal') {
      const brooch = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.058)), goldMat);
      brooch.position.set(0, 1.01, 0.295);
      bodyGroup.add(brooch);

      [-0.36, 0.36].forEach((x) => {
        const ep = makeShadow(
          new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 16, 12)), goldMat),
        );
        ep.scale.set(1.1, 0.7, 1.0);
        ep.position.set(x, 1.14, 0);
        bodyGroup.add(ep);
      });
    } else {
      const scholarCollar = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.22, 0.036, 10, 28)),
        goldMat,
      );
      scholarCollar.rotation.x = Math.PI / 2;
      scholarCollar.position.y = 1.16;
      bodyGroup.add(scholarCollar);
    }
  } else if (config.outfitStyle === 'shepherd') {
    const sash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.72, 0.07)), accentMat);
    sash.rotation.z = 0.55;
    sash.position.set(0, 0.9, 0.24);
    bodyGroup.add(sash);
  } else if (config.outfitStyle === 'armor') {
    const chestPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.36, 0.08)),
      silverMat,
    );
    chestPlate.position.set(0, 0.95, 0.225);
    bodyGroup.add(chestPlate);

    const crest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.26, 0.05)), accentMat);
    crest.position.set(0, 0.95, 0.27);
    bodyGroup.add(crest);
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.06, 0.05)), goldMat);
    bar.position.set(0, 0.99, 0.285);
    bodyGroup.add(bar);
    [-0.37, 0.37].forEach((x) => {
      const pauldron = makeShadow(
        new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 16, 12)), silverMat),
      );
      pauldron.position.set(x, 1.12, 0);
      bodyGroup.add(pauldron);

      const rivet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 8)), goldMat);
      rivet.position.set(x * 1.12, 1.16, 0.08);
      bodyGroup.add(rivet);
    });
  } else {
    // Classic tunic collar trim
    const collar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.21, 0.04, 12, 28)),
      accentMat,
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.16;
    bodyGroup.add(collar);
  }

  // Accessories attached to body
  let wingsGroup: THREE.Group | undefined;
  if (config.accessory === 'scarf') {
    const wrap = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.25, 0.068, 12, 32)),
      accentMat,
    );
    wrap.rotation.x = Math.PI / 2;
    wrap.position.y = 1.18;
    bodyGroup.add(wrap);

    const tail = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.42, 0.06)), accentMat),
    );
    tail.rotation.z = -0.18;
    tail.position.set(0.16, 0.98, 0.27);
    bodyGroup.add(tail);

    const fringe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.04, 0.065)), goldMat);
    fringe.rotation.z = -0.18;
    fringe.position.set(0.198, 0.77, 0.272);
    bodyGroup.add(fringe);
  } else if (config.accessory === 'cloak') {
    const capeMat = accentMat.clone();
    capeMat.side = THREE.DoubleSide;
    materials.push(capeMat);

    const cape = makeShadow(
      new THREE.Mesh(
        trackGeo(
          new THREE.CylinderGeometry(0.28, 0.56, 0.96, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
        ),
        capeMat,
      ),
    );
    cape.position.set(0, 0.74, -0.05);
    cape.rotation.x = 0.14;
    bodyGroup.add(cape);

    [-0.18, 0.18].forEach((x) => {
      const clasp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 12, 10)), goldMat);
      clasp.position.set(x, 1.13, 0.21);
      bodyGroup.add(clasp);
    });
  } else if (config.accessory === 'wings') {
    wingsGroup = new THREE.Group();
    wingsGroup.position.set(0, 1.04, -0.24);
    bodyGroup.add(wingsGroup);

    [-1, 1].forEach((side) => {
      const wing = new THREE.Group();
      wing.position.set(side * 0.14, 0, 0);

      const outerShape = new THREE.Shape();
      outerShape.moveTo(0, 0);
      outerShape.quadraticCurveTo(side * 0.58, 0.56, side * 0.96, 0.32);
      outerShape.quadraticCurveTo(side * 0.76, -0.06, side * 0.62, -0.32);
      outerShape.quadraticCurveTo(side * 0.34, -0.38, 0, -0.2);
      const wingGeo = trackGeo(
        new THREE.ExtrudeGeometry(outerShape, {
          depth: 0.055,
          bevelEnabled: true,
          bevelThickness: 0.024,
          bevelSize: 0.02,
          bevelSegments: 3,
        }),
      );
      const wingMesh = makeShadow(new THREE.Mesh(wingGeo, whiteFeatherMat));
      wingMesh.rotation.y = side * -0.26;
      wing.add(wingMesh);

      const innerShape = new THREE.Shape();
      innerShape.moveTo(side * 0.04, -0.02);
      innerShape.quadraticCurveTo(side * 0.38, 0.32, side * 0.64, 0.14);
      innerShape.quadraticCurveTo(side * 0.48, -0.14, side * 0.04, -0.14);
      const innerGeo = trackGeo(
        new THREE.ExtrudeGeometry(innerShape, {
          depth: 0.065,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.012,
          bevelSegments: 2,
        }),
      );
      const innerMesh = new THREE.Mesh(innerGeo, ivoryFeatherMat);
      innerMesh.position.z = -0.008;
      innerMesh.rotation.y = side * -0.26;
      wing.add(innerMesh);

      wingsGroup!.add(wing);
    });
  } else if (config.accessory === 'radiant') {
    wingsGroup = new THREE.Group();
    wingsGroup.position.set(0, 1.08, -0.25);
    bodyGroup.add(wingsGroup);

    const radiantGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffdf6b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.72,
        roughness: 0.22,
        metalness: 0.78,
      }),
    );

    [-1, 1].forEach((side) => {
      const wing = new THREE.Group();
      wing.position.set(side * 0.14, 0, 0);

      // Swept upper seraph plume
      const outerShape = new THREE.Shape();
      outerShape.moveTo(0, 0.04);
      outerShape.quadraticCurveTo(side * 0.72, 0.78, side * 1.18, 0.42);
      outerShape.quadraticCurveTo(side * 0.96, -0.02, side * 0.76, -0.44);
      outerShape.quadraticCurveTo(side * 0.44, -0.5, 0, -0.24);
      const wingGeo = trackGeo(
        new THREE.ExtrudeGeometry(outerShape, {
          depth: 0.055,
          bevelEnabled: true,
          bevelThickness: 0.026,
          bevelSize: 0.022,
          bevelSegments: 3,
        }),
      );
      const wingMesh = makeShadow(new THREE.Mesh(wingGeo, radiantGoldMat));
      wingMesh.rotation.y = side * -0.24;
      wing.add(wingMesh);

      // Pearl inner feather crest
      const innerShape = new THREE.Shape();
      innerShape.moveTo(side * 0.05, 0.0);
      innerShape.quadraticCurveTo(side * 0.52, 0.48, side * 0.84, 0.2);
      innerShape.quadraticCurveTo(side * 0.62, -0.18, side * 0.05, -0.16);
      const innerGeo = trackGeo(
        new THREE.ExtrudeGeometry(innerShape, {
          depth: 0.072,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.014,
          bevelSegments: 2,
        }),
      );
      const innerMesh = new THREE.Mesh(innerGeo, whiteFeatherMat);
      innerMesh.position.z = -0.01;
      innerMesh.rotation.y = side * -0.24;
      wing.add(innerMesh);

      // Orbiting feather tip starlight crystals
      [
        [side * 1.04, 0.34],
        [side * 0.86, 0.0],
        [side * 0.66, -0.32],
      ].forEach(([sx, sy]) => {
        const spark = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.052)), whiteGlossMat);
        spark.position.set(sx, sy, 0.06);
        wing.add(spark);
      });

      wingsGroup!.add(wing);
    });
  } else if (config.accessory === 'necklace') {
    const cord = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.02, 10, 28)),
      goldMat,
    );
    cord.rotation.x = Math.PI / 2 - 0.35;
    cord.position.set(0, 1.1, 0.05);
    bodyGroup.add(cord);

    const medal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.088, 0.088, 0.032, 20)),
      goldMat,
    );
    medal.rotation.x = Math.PI / 2;
    medal.position.set(0, 0.95, 0.29);
    bodyGroup.add(medal);

    const jewel = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.042)),
      accentMat,
    );
    jewel.position.set(0, 0.95, 0.315);
    bodyGroup.add(jewel);
  }

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.08, 0);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.08, 0);
  bodyGroup.add(rightArm);

  const hasRightHandProp = config.prop !== 'none' && config.prop !== 'dove';

  const buildArm = (armGroup: THREE.Group, isRight: boolean) => {
    const sleeve = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.095, 0.28, 8, 16)), torsoMat),
    );
    sleeve.position.y = -0.16;
    armGroup.add(sleeve);

    const cuff = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.096, 0.02, 8, 18)),
      config.outfitStyle === 'armor' ? goldMat : accentMat,
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.27;
    armGroup.add(cuff);

    const hand = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.098, 16, 12)), skinMat),
    );
    hand.position.y = -0.36;
    armGroup.add(hand);

    if (isRight && hasRightHandProp) {
      armGroup.rotation.x = -0.58;
      armGroup.rotation.z = 0.14;
    } else {
      armGroup.rotation.z = isRight ? 0.18 : -0.18;
    }
  };
  buildArm(leftArm, false);
  buildArm(rightArm, true);

  // Held Props (right hand or companion dove)
  let lanternGlow: THREE.Mesh | undefined;
  let doveGroup: THREE.Group | undefined;

  if (config.prop === 'bible') {
    const bookGroup = new THREE.Group();
    bookGroup.position.set(-0.02, -0.36, 0.16);
    bookGroup.rotation.set(0.45, -0.25, 0);
    const coverMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5e2129, roughness: 0.62, metalness: 0.1 }),
    );
    const pagesMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85, metalness: 0 }),
    );
    const pages = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.08)), pagesMat),
    );
    bookGroup.add(pages);
    const front = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.36, 0.025)), coverMat);
    front.position.z = 0.045;
    bookGroup.add(front);
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.36, 0.025)), coverMat);
    back.position.z = -0.045;
    bookGroup.add(back);
    const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.18, 0.015)), goldMat);
    crossV.position.set(0, 0.01, 0.062);
    bookGroup.add(crossV);
    const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.032, 0.015)), goldMat);
    crossH.position.set(0, 0.04, 0.062);
    bookGroup.add(crossH);
    rightArm.add(bookGroup);
  } else if (config.prop === 'staff') {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.92, 0.16),
      new THREE.Vector3(0, 0.45, 0.16),
      new THREE.Vector3(0, 0.68, 0.12),
      new THREE.Vector3(0, 0.72, -0.02),
      new THREE.Vector3(0, 0.58, -0.1),
    ]);
    const staff = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.042, 12, false)), woodMat),
    );
    staff.rotation.x = 0.58;
    staff.position.set(0.08, -0.12, 0.12);
    rightArm.add(staff);
  } else if (config.prop === 'lantern') {
    const lan = new THREE.Group();
    lan.position.set(0.05, -0.45, 0.18);
    lan.rotation.x = 0.58;
    const handle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.065, 0.012, 8, 18, Math.PI)),
      goldMat,
    );
    handle.position.y = 0.19;
    lan.add(handle);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.12, 6)), goldMat);
    cap.position.y = 0.12;
    lan.add(cap);
    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe484,
        emissive: 0xffb703,
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
    );
    lanternGlow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 6)), glowMat);
    lan.add(lanternGlow);
    // Brass cage ribs around lantern glass
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rib = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6)), goldMat);
      rib.position.set(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
      lan.add(rib);
    }
    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.05, 6)), goldMat);
    base.position.y = -0.12;
    lan.add(base);
    rightArm.add(lan);
  } else if (config.prop === 'harp') {
    const harp = new THREE.Group();
    harp.position.set(0.02, -0.32, 0.22);
    harp.rotation.set(0.5, -0.25, 0);
    const frame = makeShadow(
      new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.2, 0.032, 12, 24, Math.PI * 1.45)),
        goldMat,
      ),
    );
    frame.rotation.z = -Math.PI * 0.2;
    harp.add(frame);
    for (let i = -2; i <= 2; i++) {
      const s = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.28 - Math.abs(i) * 0.04, 6)),
        whiteGlossMat,
      );
      s.position.set(i * 0.055, 0, 0);
      harp.add(s);
    }
    rightArm.add(harp);
  } else if (config.prop === 'olive') {
    const olive = new THREE.Group();
    olive.position.set(0.04, -0.35, 0.18);
    olive.rotation.set(0.4, 0, -0.35);
    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.56, 8)),
      woodMat,
    );
    stem.position.y = 0.2;
    olive.add(stem);
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3f8f4e, roughness: 0.68, metalness: 0.02 }),
    );
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 10, 8)), leafMat);
      leaf.scale.set(0.65, 1.5, 0.35);
      const side = i % 2 === 0 ? -1 : 1;
      leaf.position.set(side * 0.09, 0.14 + i * 0.068, 0);
      leaf.rotation.z = side * -0.7;
      olive.add(leaf);
    }
    rightArm.add(olive);
  } else if (config.prop === 'dove') {
    doveGroup = new THREE.Group();
    doveGroup.position.set(0.64, 1.88, 0.12);
    const body = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 16, 12)), whiteFeatherMat),
    );
    body.scale.set(1, 0.85, 1.35);
    doveGroup.add(body);
    const dHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 14, 12)), whiteFeatherMat);
    dHead.position.set(0, 0.12, 0.13);
    doveGroup.add(dHead);
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.032, 0.08, 8)), goldMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.11, 0.24);
    doveGroup.add(beak);
    [-1, 1].forEach((side) => {
      const dWing = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.12, 12, 10)),
        whiteFeatherMat,
      );
      dWing.scale.set(1.5, 0.25, 0.78);
      dWing.position.set(side * 0.16, 0.06, -0.02);
      dWing.rotation.z = side * 0.32;
      doveGroup!.add(dWing);
    });
    bodyGroup.add(doveGroup);
  } else if (config.prop === 'scroll') {
    const scrollGroup = new THREE.Group();
    scrollGroup.position.set(0.02, -0.34, 0.2);
    scrollGroup.rotation.set(0.45, -0.15, -0.32);

    const parchmentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.72,
        metalness: 0.04,
      }),
    );
    const body = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.088, 0.44, 18)), parchmentMat),
    );
    scrollGroup.add(body);

    [-0.23, 0.23].forEach((py) => {
      const cap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.108, 0.108, 0.05, 18)),
        goldMat,
      );
      cap.position.y = py;
      scrollGroup.add(cap);

      const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 12, 10)), goldMat);
      finial.position.y = py + (py > 0 ? 0.045 : -0.045);
      scrollGroup.add(finial);
    });

    const ribbonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.48, metalness: 0.1 }),
    );
    const ribbon = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.095, 0.02, 10, 24)),
      ribbonMat,
    );
    ribbon.rotation.x = Math.PI / 2;
    scrollGroup.add(ribbon);

    const sealMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.75,
        roughness: 0.2,
        metalness: 0.85,
      }),
    );
    const seal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.028, 12)), sealMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0, 0.1);
    scrollGroup.add(seal);

    rightArm.add(scrollGroup);
  }

  // Head Group (charming Wayground-inspired oversized head)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  bodyGroup.add(headGroup);

  const head = makeShadow(
    new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 32, 26)), skinMat),
  );
  head.scale.set(1.04, 0.98, 0.98);
  headGroup.add(head);

  // Ears
  [-0.44, 0.44].forEach((x) => {
    const ear = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 14, 12)), skinMat),
    );
    ear.position.set(x, -0.02, 0);
    headGroup.add(ear);
  });

  // Expressive Eyes + Catchlights
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.068, 16, 14));
  const leftEye = new THREE.Mesh(eyeGeo, darkEyeMat);
  leftEye.scale.set(0.9, 1.15, 0.65);
  leftEye.position.set(-0.16, 0.02, 0.415);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, darkEyeMat);
  rightEye.scale.set(0.9, 1.15, 0.65);
  rightEye.position.set(0.16, 0.02, 0.415);
  headGroup.add(rightEye);

  [-0.145, 0.175].forEach((cx) => {
    const glint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 10, 8)), whiteGlossMat);
    glint.position.set(cx, 0.055, 0.45);
    headGroup.add(glint);
  });

  // Subtle expressive eyebrows
  const browGeo = trackGeo(new THREE.CapsuleGeometry(0.018, 0.085, 6, 10));
  const leftBrow = new THREE.Mesh(browGeo, hairMat);
  leftBrow.position.set(-0.16, 0.145, 0.425);
  leftBrow.rotation.z = Math.PI / 2 - 0.12;
  headGroup.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeo, hairMat);
  rightBrow.position.set(0.16, 0.145, 0.425);
  rightBrow.rotation.z = Math.PI / 2 + 0.12;
  headGroup.add(rightBrow);

  // Cute subtle button nose
  const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 12, 10)), skinMat);
  nose.scale.set(1.1, 0.85, 1.0);
  nose.position.set(0, -0.04, 0.448);
  headGroup.add(nose);

  // Rosy Cheeks
  [-0.27, 0.27].forEach((cx) => {
    const cheek = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.068, 16)), blushMat);
    cheek.position.set(cx, -0.09, 0.39);
    cheek.rotation.y = cx < 0 ? -0.46 : 0.46;
    headGroup.add(cheek);
  });

  // Warm Smile
  const smile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.09, 0.017, 10, 20, Math.PI)),
    darkEyeMat,
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.11, 0.425);
  headGroup.add(smile);

  // Glasses accessory on head
  if (config.accessory === 'glasses') {
    [-0.16, 0.16].forEach((gx) => {
      const rim = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.115, 0.018, 10, 24)),
        goldMat,
      );
      rim.position.set(gx, 0.02, 0.445);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.02, 0.02)), goldMat);
    bridge.position.set(0, 0.03, 0.455);
    headGroup.add(bridge);
  }

  // Hair Styles
  if (config.hairStyle !== 'bald') {
    const cap = makeShadow(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.475, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairMat,
      ),
    );
    cap.position.y = 0.03;
    headGroup.add(cap);

    if (config.hairStyle === 'curls') {
      const offsets: [number, number, number, number][] = [
        [-0.28, 0.34, 0.25, 0.16],
        [0, 0.43, 0.24, 0.18],
        [0.28, 0.33, 0.24, 0.16],
        [-0.36, 0.22, 0.06, 0.17],
        [0.36, 0.22, 0.06, 0.17],
        [-0.18, 0.44, -0.08, 0.18],
        [0.18, 0.44, -0.08, 0.18],
        [0, 0.34, -0.34, 0.19],
      ];
      offsets.forEach(([x, y, z, r]) => {
        const puff = makeShadow(
          new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 14, 12)), hairMat),
        );
        puff.position.set(x, y, z);
        headGroup.add(puff);
      });
    } else if (config.hairStyle === 'short') {
      const bangs = makeShadow(
        new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.13, 0.22)), hairMat),
      );
      bangs.position.set(0, 0.28, 0.33);
      bangs.rotation.x = -0.25;
      headGroup.add(bangs);
    } else if (config.hairStyle === 'flowing') {
      const back = makeShadow(
        new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.32, 0.44, 10, 20)), hairMat),
      );
      back.scale.set(1.22, 1, 0.65);
      back.position.set(0, -0.18, -0.28);
      headGroup.add(back);
      [-0.38, 0.38].forEach((sx) => {
        const lock = makeShadow(
          new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.11, 0.46, 8, 12)), hairMat),
        );
        lock.position.set(sx, -0.16, 0.02);
        headGroup.add(lock);
      });
    } else if (config.hairStyle === 'braids') {
      [-0.4, 0.4].forEach((sx) => {
        for (let i = 0; i < 4; i++) {
          const bead = makeShadow(
            new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095 - i * 0.01, 12, 10)), hairMat),
          );
          bead.position.set(sx * (1 + i * 0.05), 0.04 - i * 0.14, -0.05);
          headGroup.add(bead);
        }
        const tie = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.02, 8, 16)), goldMat);
        tie.rotation.x = Math.PI / 2;
        tie.position.set(sx * 1.15, -0.42, -0.05);
        headGroup.add(tie);
      });
    } else if (config.hairStyle === 'tuft') {
      const swoop = makeShadow(
        new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 0.42, 12)), hairMat),
      );
      swoop.position.set(0.05, 0.56, 0.18);
      swoop.rotation.set(0.55, 0, -0.35);
      headGroup.add(swoop);
    }
  }

  // Headgear / Hats
  let haloMesh: THREE.Object3D | undefined;
  if (config.hat === 'halo') {
    const haloGroup = new THREE.Group();
    haloGroup.position.y = 0.72;
    const haloMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe47a,
        emissive: 0xffb703,
        emissiveIntensity: 0.95,
        roughness: 0.18,
        metalness: 0.85,
      }),
    );
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.38, 0.042, 14, 48)), haloMat);
    ring.rotation.x = Math.PI / 2;
    haloGroup.add(ring);

    const softGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    const aura = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.41, 0.085, 8, 36)), softGlowMat);
    aura.rotation.x = Math.PI / 2;
    haloGroup.add(aura);

    headGroup.add(haloGroup);
    haloMesh = haloGroup;
  } else if (config.hat === 'crown') {
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 0.46;
    const band = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.33, 0.3, 0.18, 24)), goldMat),
    );
    crownGroup.add(band);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const point = makeShadow(
        new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.22, 6)), goldMat),
      );
      point.position.set(Math.cos(angle) * 0.28, 0.16, Math.sin(angle) * 0.28);
      crownGroup.add(point);

      const pearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), whiteGlossMat);
      pearl.position.set(Math.cos(angle) * 0.28, 0.28, Math.sin(angle) * 0.28);
      crownGroup.add(pearl);

      const gem = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.045)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xe11d48 : 0x2563eb,
            roughness: 0.12,
            metalness: 0.2,
            emissive: i % 2 === 0 ? 0xe11d48 : 0x2563eb,
            emissiveIntensity: 0.25,
          }),
        ),
      );
      gem.position.set(Math.cos(angle) * 0.32, 0.0, Math.sin(angle) * 0.32);
      crownGroup.add(gem);
    }
    headGroup.add(crownGroup);
  } else if (config.hat === 'laurel') {
    const laurelGroup = new THREE.Group();
    laurelGroup.position.y = 0.24;
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      if (Math.sin(angle) > 0.82) continue;
      const leaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 8)), goldMat);
      leaf.scale.set(0.55, 1.35, 0.35);
      leaf.position.set(Math.cos(angle) * 0.48, 0, Math.sin(angle) * 0.46);
      leaf.rotation.y = -angle;
      leaf.rotation.z = 0.4;
      laurelGroup.add(leaf);
    }
    headGroup.add(laurelGroup);
  } else if (config.hat === 'headwrap') {
    const wrapMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.88, metalness: 0 }),
    );
    const wrap = makeShadow(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.51, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48)),
        wrapMat,
      ),
    );
    wrap.position.y = 0.06;
    headGroup.add(wrap);
    const cord = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.042, 10, 32)),
      goldMat,
    );
    cord.rotation.x = Math.PI / 2;
    cord.position.y = 0.28;
    headGroup.add(cord);
  } else if (config.hat === 'wizard') {
    const brim = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 32)), outfitMat),
    );
    brim.position.y = 0.36;
    headGroup.add(brim);
    const cone = makeShadow(
      new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.78, 24)), outfitMat),
    );
    cone.position.set(0, 0.74, -0.04);
    cone.rotation.x = -0.14;
    headGroup.add(cone);
    const band = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.39, 0.045, 10, 32)),
      goldMat,
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.41;
    headGroup.add(band);

    // Decorative golden stars on the hat cone
    const starCoords: [number, number, number, number][] = [
      [0, 0.68, 0.22, 0.052],
      [-0.18, 0.56, 0.22, 0.036],
      [0.2, 0.62, 0.16, 0.04],
      [-0.08, 0.84, 0.09, 0.032],
    ];
    starCoords.forEach(([sx, sy, sz, sr]) => {
      const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(sr)), goldMat);
      star.position.set(sx, sy, sz);
      headGroup.add(star);
    });
  } else if (config.hat === 'celestial') {
    const celGroup = new THREE.Group();
    celGroup.position.y = 0.56;

    const starGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.88,
        roughness: 0.16,
        metalness: 0.9,
      }),
    );
    const gemGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.95,
        roughness: 0.12,
        metalness: 0.3,
      }),
    );

    const circlet = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.38, 0.028, 12, 40)),
      starGoldMat,
    );
    circlet.rotation.x = Math.PI / 2;
    celGroup.add(circlet);

    // Rising crescent spires & orbiting diamond stars
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const isMain = i % 2 === 0;
      const h = isMain ? 0.24 : 0.12;
      const spire = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(isMain ? 0.048 : 0.032, h, 4)),
        starGoldMat,
      );
      spire.position.set(Math.cos(a) * 0.38, h * 0.52, Math.sin(a) * 0.38);
      celGroup.add(spire);

      const crystal = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(isMain ? 0.056 : 0.038)),
        isMain ? gemGlowMat : whiteGlossMat,
      );
      crystal.position.set(Math.cos(a) * (isMain ? 0.41 : 0.46), isMain ? 0.31 : 0.18, Math.sin(a) * (isMain ? 0.41 : 0.46));
      celGroup.add(crystal);
    }

    // Center hovering starlight halo ring
    const upperRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.018, 10, 32)),
      gemGlowMat,
    );
    upperRing.rotation.x = Math.PI / 2;
    upperRing.position.y = 0.24;
    celGroup.add(upperRing);

    headGroup.add(celGroup);
    haloMesh = celGroup;
  }

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftEye,
    rightEye,
    leftBrow,
    rightBrow,
    haloMesh,
    wingsGroup,
    doveGroup,
    lanternGlow,
    pedestalGlow,
    hasRightHandProp,
    dispose,
  };
}
