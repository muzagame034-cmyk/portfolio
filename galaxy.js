/* ============================================================
   galaxy.js — 3D Galaktika + sahifaga qarab kamera animatsiyasi
   Har sahifada window.GALAXY_CONFIG = { camX, camY, camZ, lookAt }
   orqali galaktika pozitsiyasi boshqariladi.
============================================================ */
(function initGalaxy() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);

  /* ---- Per-page galaxy configuration ----
     Each page sets window.GALAXY_CONFIG before galaxy.js loads.
     Defaults to home position if not set.
  ---- */
  const CFG = window.GALAXY_CONFIG || {};
  const startCam = {
    x: CFG.startX !== undefined ? CFG.startX : 1.5,
    y: CFG.startY !== undefined ? CFG.startY : 3.5,
    z: CFG.startZ !== undefined ? CFG.startZ : 7,
  };
  const targetCam = {
    x: CFG.targetX !== undefined ? CFG.targetX : startCam.x,
    y: CFG.targetY !== undefined ? CFG.targetY : startCam.y,
    z: CFG.targetZ !== undefined ? CFG.targetZ : startCam.z,
  };

  // Begin from "entry" position (further away or offset) then fly in
  const entryCam = {
    x: CFG.entryX !== undefined ? CFG.entryX : startCam.x,
    y: CFG.entryY !== undefined ? CFG.entryY : startCam.y + 4,
    z: CFG.entryZ !== undefined ? CFG.entryZ : startCam.z + 6,
  };

  camera.position.set(entryCam.x, entryCam.y, entryCam.z);
  camera.lookAt(0, 0, 0);

  /* ---- Star Texture (soft circle, no squares) ---- */
  function makeStarTex(size = 128) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
    g.addColorStop(0,   'rgba(255,255,255,1)');
    g.addColorStop(0.18,'rgba(255,255,255,0.9)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    g.addColorStop(1,   'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
    return new THREE.CanvasTexture(c);
  }
  const starTex = makeStarTex(128);

  const galaxyGroup = new THREE.Group();
  scene.add(galaxyGroup);

  /* ---- Gaussian random ---- */
  function gauss() {
    let u=0, v=0;
    while(!u) u=Math.random();
    while(!v) v=Math.random();
    return Math.sqrt(-2*Math.log(u)) * Math.cos(2*Math.PI*v);
  }

  /* ---- Spiral galaxy particles ---- */
  function createGalaxy() {
    const N=18000, ARMS=4, SPIN=1.5, R=7;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N*3);
    const col = new Float32Array(N*3);
    const cCore=new THREE.Color('#ffe8d0'), cMid=new THREE.Color('#ff2d78'),
          cOut =new THREE.Color('#00e5ff'), cHalo=new THREE.Color('#4488ff');
    for(let i=0;i<N;i++){
      const i3=i*3, arm=i%ARMS, r=Math.pow(Math.random(),1.6)*R;
      const a=(arm/ARMS)*Math.PI*2, s=r*SPIN, sc=r*0.18+0.05;
      pos[i3]  =Math.cos(a+s)*r+gauss()*sc;
      pos[i3+1]=gauss()*r*0.028;
      pos[i3+2]=Math.sin(a+s)*r+gauss()*sc;
      const t=r/R;
      let c = t<0.2 ? cCore.clone().lerp(cMid,t/0.2)
            : t<0.6 ? cMid.clone().lerp(cOut,(t-0.2)/0.4)
            : cOut.clone().lerp(cHalo,(t-0.6)/0.4);
      const b=0.75+Math.random()*0.5;
      col[i3]=c.r*b; col[i3+1]=c.g*b; col[i3+2]=c.b*b;
    }
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
      size:0.055, map:starTex, alphaMap:starTex, alphaTest:0.001,
      sizeAttenuation:true, vertexColors:true, transparent:true,
      depthWrite:false, blending:THREE.AdditiveBlending
    }));
  }
  galaxyGroup.add(createGalaxy());

  /* ---- Background stars ---- */
  function createStarField() {
    const N=3500, geo=new THREE.BufferGeometry(), pos=new Float32Array(N*3);
    for(let i=0;i<N;i++){
      const t=Math.random()*Math.PI*2, p=Math.acos(2*Math.random()-1), r=60+Math.random()*60;
      pos[i*3]=r*Math.sin(p)*Math.cos(t); pos[i*3+1]=r*Math.sin(p)*Math.sin(t); pos[i*3+2]=r*Math.cos(p);
    }
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    return new THREE.Points(geo,new THREE.PointsMaterial({
      size:0.12,map:starTex,alphaMap:starTex,alphaTest:0.001,
      color:new THREE.Color('#aaccff'),transparent:true,
      depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.5
    }));
  }
  scene.add(createStarField());

  /* ---- GLB (optional) ---- */
  try {
    new THREE.GLTFLoader().load('need_some_space.glb', gltf => {
      const m=gltf.scene, bx=new THREE.Box3().setFromObject(m), ct=new THREE.Vector3();
      bx.getCenter(ct); m.position.sub(ct);
      const sz=new THREE.Vector3(); bx.getSize(sz);
      m.scale.setScalar(6/Math.max(sz.x,sz.y,sz.z));
      galaxyGroup.add(m);
    }, undefined, ()=>{});
  } catch(e){}

  /* ---- State ---- */
  let scrollY=0, rotCurrent=0, rotVelocity=0, lastScroll=0;
  let camX=entryCam.x, camY=entryCam.y, camZ=entryCam.z;
  let introPlayed = false;
  let introProgress = 0; // 0→1 over ~2s

  window.addEventListener('scroll', ()=>{
    const d=window.scrollY-lastScroll;
    lastScroll=window.scrollY; scrollY=window.scrollY;
    rotVelocity+=d*0.0008;
  },{ passive:true });

  window.addEventListener('resize', ()=>{
    camera.aspect=window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth,window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  });

  /* ---- Render loop ---- */
  const clock = new THREE.Clock();
  let introStartTime = null;

  (function render() {
    requestAnimationFrame(render);
    const elapsed = clock.getElapsedTime();
    const dt = clock.getDelta ? clock.getDelta() : 1/60;

    /* -- Page intro fly-in animation (first 2.2s after load) -- */
    if (!introPlayed) {
      if (introStartTime === null) introStartTime = elapsed;
      const t = Math.min((elapsed - introStartTime) / 2.2, 1);
      // Ease out expo
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      introProgress = ease;
      camX = entryCam.x + (startCam.x - entryCam.x) * ease;
      camY = entryCam.y + (startCam.y - entryCam.y) * ease;
      camZ = entryCam.z + (startCam.z - entryCam.z) * ease;
      if (t >= 1) introPlayed = true;
    } else {
      /* -- Normal scroll-driven camera -- */
      const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1);
      const scrollT = Math.min(scrollY / maxScroll, 1);

      // Camera Z — scroll bilan biroz yaqinlashadi
      const tgtZ = targetCam.z + scrollT * 2.5;
      camZ += (tgtZ - camZ) * 0.04;

      // Camera Y/X — idle breathe
      camY += (targetCam.y + Math.sin(elapsed * 0.18) * 0.2 - camY) * 0.03;
      camX += (targetCam.x + Math.sin(elapsed * 0.12) * 0.22 - camX) * 0.03;
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0, 0);

    /* -- Rotation -- */
    const maxScroll2 = Math.max(document.body.scrollHeight - window.innerHeight, 1);
    const sT = Math.min(scrollY / maxScroll2, 1);

    // Y axis — scroll velocity + idle spin + scroll drives 360° full rotation
    rotVelocity *= 0.94;
    rotCurrent += rotVelocity + 0.00055 + sT * 0.004;
    galaxyGroup.rotation.y = rotCurrent;

    // X axis — scroll = 0 dan full 360° (Math.PI*2) gacha aylana
    galaxyGroup.rotation.x = 0.32 + sT * Math.PI * 0.6;

    // Z axis — torque: scroll bilan o'z atrofida ham burилади
    galaxyGroup.rotation.z = sT * Math.PI * 0.4 + Math.sin(elapsed * 0.08) * 0.05;

    // Scale — nafas olish
    galaxyGroup.scale.setScalar(1 + Math.sin(elapsed * 0.28) * 0.012);

    renderer.render(scene, camera);
  })();
})();
