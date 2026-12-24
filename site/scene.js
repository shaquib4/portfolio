import * as THREE from 'three';

export function createScene(host, selected, onLost, onSelect, paused = false) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5,5,3,-3,.1,70);
  camera.position.set(5.8,5.2,11);
  camera.lookAt(0,.3,0);
  const group = new THREE.Group();
  group.rotation.set(.04,-.30,0);
  scene.add(group);
  const level = new THREE.GridHelper(10,18,0x5d9aab,0x2a5264);
  level.material.transparent = true;
  level.material.opacity = .45;
  level.position.y = -1.04;
  group.add(level);
  const colors = [0x8dd9f0,0xf4c98c,0x78ead1];
  const pos = [
    new THREE.Vector3(-2.55,-.04,.75),
    new THREE.Vector3(0,1.30,-.05),
    new THREE.Vector3(2.55,-.02,-.75),
  ];
  const rawCore = [
    new THREE.OctahedronGeometry(.58),
    new THREE.IcosahedronGeometry(.79,1),
    new THREE.DodecahedronGeometry(.62),
  ];
  const coreLines = rawCore.map(geo => new THREE.WireframeGeometry(geo));
  rawCore.forEach(geo => geo.dispose());
  const cageGeo = new THREE.BoxGeometry(1.50,1.50,1.50);
  const cageEdges = new THREE.EdgesGeometry(cageGeo);
  const ringGeo = new THREE.TorusGeometry(.99,.014,6,70);
  const baseGeo = new THREE.CylinderGeometry(.91,1.05,.21,6);
  const nodes = pos.map((point,i) => {
    const node = new THREE.Group();
    node.position.copy(point);
    const hit = new THREE.Mesh(cageGeo,new THREE.MeshBasicMaterial({
      color:colors[i],transparent:true,opacity:.065,depthWrite:false,
    }));
    hit.userData.stage = i;
    const edges = new THREE.LineSegments(cageEdges,new THREE.LineBasicMaterial({
      color:colors[i],transparent:true,opacity:.42,
    }));
    const core = new THREE.LineSegments(coreLines[i],new THREE.LineBasicMaterial({
      color:colors[i],transparent:true,opacity:.8,
    }));
    const orbit = new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({
      color:colors[i],transparent:true,opacity:.6,depthWrite:false,
    }));
    orbit.rotation.set(.8,.5,i*.55);
    node.add(hit,edges,core,orbit);
    group.add(node);
    const foot = new THREE.Mesh(baseGeo,new THREE.MeshBasicMaterial({color:0x173849}));
    foot.position.set(point.x,-.91,point.z);
    group.add(foot);
    const halo = new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:colors[i],transparent:true,opacity:.55}));
    halo.position.set(point.x,-.78,point.z);
    halo.rotation.x = Math.PI/2;
    group.add(halo);
    const stem = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      foot.position,point.clone().add(new THREE.Vector3(0,-.45,0)),
    ]),new THREE.LineDashedMaterial({color:colors[i],dashSize:.09,gapSize:.09,transparent:true,opacity:.43}));
    stem.computeLineDistances();
    group.add(stem);
    return {hit,edges,core,orbit,halo,node,point};
  });
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.15,-.75,1.1),pos[0].clone(),new THREE.Vector3(-1.45,.82,.92),
    pos[1].clone(),new THREE.Vector3(1.46,.69,-.95),pos[2].clone(),new THREE.Vector3(4.15,-.76,-1.06)
  ]);
  const trace = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(route.getPoints(80)),
    new THREE.LineBasicMaterial({color:0x78ead1,transparent:true,opacity:.55})
  );
  group.add(trace);
  const dotGeo = new THREE.SphereGeometry(.083,12,8);
  const dots = Array.from({length:8},(_,i) => {
    const dot = new THREE.Mesh(dotGeo,new THREE.MeshBasicMaterial({
      color:i%2 ? 0xb7fdf1 : 0xe6fdff, transparent:true, opacity:1,
    }));
    group.add(dot);
    return dot;
  });
  host.append(canvas);
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let targetX = .04, targetY = -.30, frame = 0, visible = true, destroyed = false;
  let t = 0, last = null, drag;
  function draw(now) {
    frame = 0;
    if (!visible || destroyed || document.hidden) { last = null; return; }
    const elapsed = last == null ? 0 : now - last;
    if (!paused && last != null && elapsed < 31) { request(); return; } // Cap animated frames near 30 fps.
    if (!paused) t += Math.min(elapsed,55)/1000;
    last = now;
    const wave = paused ? 0 : Math.sin(t*.44)*.085;
    group.rotation.x = paused ? targetX : THREE.MathUtils.lerp(group.rotation.x,targetX,.20);
    group.rotation.y = paused ? targetY : THREE.MathUtils.lerp(group.rotation.y,targetY+wave,.20);
    nodes.forEach(({node,point,core,orbit,halo},i) => {
      const active = i === selected;
      const bounce = paused ? 0 : Math.sin(t*(active?2.4:1.25)+i*1.3)*(active?.12:.055);
      node.position.y = point.y + bounce;
      core.rotation.set(.45+t*(active?.68:.22),.55+t*(active?.77:.32),i*.32);
      orbit.rotation.set(.8+Math.sin(t+i)*.26,.5+t*(active?.58:.20),.45+i*.55);
      halo.scale.setScalar(1+(active&&!paused?(Math.sin(t*3)+1)*.095:0));
    });
    dots.forEach((dot,i) => {
      const p = (t*.34+i*.125)%1;
      route.getPointAt(p,dot.position);
      dot.material.opacity = .32+Math.sin(Math.PI*p)*.68;
    });
    renderer.render(scene,camera);
    if (!paused) request();
  }
  function request() { if (!frame && visible && !destroyed && !document.hidden) frame = requestAnimationFrame(draw); }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = width/height, span = Math.max(2.9,4.85/ratio);
    camera.left = -span*ratio; camera.right = span*ratio;
    camera.top = span; camera.bottom = -span;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(devicePixelRatio || 1,1.55,Math.sqrt(580000/(width*height)));
    renderer.setSize(Math.max(1,Math.floor(width*pixelRatio)),Math.max(1,Math.floor(height*pixelRatio)),false);
    request();
  }
  function select(i) {
    selected = i;
    nodes.forEach(({hit,edges,core,orbit,halo},index) => {
      const active = index === i;
      hit.material.opacity = active ? .17 : .045;
      edges.material.opacity = active ? .96 : .34;
      core.material.opacity = active ? 1 : .52;
      orbit.material.opacity = active ? .9 : .26;
      halo.material.opacity = active ? .85 : .28;
    });
    request();
  }
  function down(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,startX:targetX,startY:targetY,moved:false};
    host.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    drag.moved = true;
    host.classList.add('dragging');
    targetY = Math.max(-1.15,Math.min(.8,drag.startY+dx*.008));
    targetX = Math.max(-.35,Math.min(.50,drag.startX+dy*.005));
    request();
  }
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const gesture = drag;
    drag = undefined;
    host.classList.remove('dragging');
    if (event.type !== 'pointerup' || gesture.moved) return;
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    pointer.set((event.clientX-box.left)/box.width*2-1,-((event.clientY-box.top)/box.height*2-1));
    ray.setFromCamera(pointer,camera);
    const hit = ray.intersectObjects(nodes.map(node=>node.hit),false)[0];
    if (hit) onSelect(hit.object.userData.stage);
  }
  function pause(value) { paused = value;last = null;request(); }
  function onVisibility() {
    last = null;
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    request();
  }
  function lost(event) { event.preventDefault(); onLost(); }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const events = { pointerdown:down,pointermove:move,pointerup:finish,pointercancel:finish,lostpointercapture:finish };
  for(const [event,handler] of Object.entries(events)) host.addEventListener(event,handler);
  document.addEventListener('visibilitychange',onVisibility);
  canvas.addEventListener('webglcontextlost',lost);
  resize();
  select(selected);
  return {
    select,
    setPaused:pause,
    setVisible(value) {
      visible = value;
      last = null;
      if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
      request();
    },
    dispose() {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      for(const [event,handler] of Object.entries(events)) host.removeEventListener(event,handler);
      document.removeEventListener('visibilitychange',onVisibility);
      canvas.removeEventListener('webglcontextlost',lost);
      const resources = new Set();
      scene.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        for (const material of [object.material].flat().filter(Boolean)) resources.add(material);
      });
      for (const resource of resources) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
