import * as THREE from 'three';

export function createScene(host, selected, onLost) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5,5,3,-3,.1,70);
  camera.position.set(6.8,4.8,10);
  camera.lookAt(0,0,0);
  const group = new THREE.Group();
  group.rotation.set(.015,-.18,0);
  scene.add(group);
  const level = new THREE.GridHelper(10,16,0x58739d,0x3a557e);
  level.material.transparent = true;
  level.material.opacity = .42;
  level.position.y = -.86;
  group.add(level);
  const palette = [0x85cbfc,0xa5acff,0x8aefd9];
  const positions = [
    new THREE.Vector3(-2.15,-.18,.8),
    new THREE.Vector3(0,.85,-.1),
    new THREE.Vector3(2.15,-.15,-.7),
  ];
  const geom = new THREE.BoxGeometry(1.48,1.4,1.48);
  const cubeEdges = new THREE.EdgesGeometry(geom);
  const coreGeo = new THREE.IcosahedronGeometry(.43,0);
  const coreEdges = new THREE.EdgesGeometry(coreGeo);
  const cubes = positions.map((position,index) => {
    const cube = new THREE.Group();
    cube.position.copy(position);
    const fill = new THREE.Mesh(geom,new THREE.MeshBasicMaterial({
      color:palette[index], transparent:true,opacity:.09,depthWrite:false,
    }));
    const wire = new THREE.LineSegments(cubeEdges,new THREE.LineBasicMaterial({
      color:palette[index],transparent:true,opacity:.64,
    }));
    const core = new THREE.LineSegments(coreEdges,new THREE.LineBasicMaterial({
      color:palette[index],transparent:true,opacity:.72,
    }));
    core.rotation.set(.5,.4,.1);
    cube.add(fill,wire,core);
    group.add(cube);
    return {wire,fill,core,cube};
  });
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(positions),
    new THREE.LineDashedMaterial({color:0xb7f9ff,dashSize:.12,gapSize:.09, transparent:true,opacity:.68})
  );
  line.computeLineDistances();
  group.add(line);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),new THREE.MeshBasicMaterial({color:0xe7ffff}));
  dot.position.copy(positions[selected]);
  group.add(dot);
  host.append(canvas);
  let targetX = 0, targetY = -.18, running = 0, visible = true, destroyed = false;
  function render() {
    running = 0;
    if (!visible || destroyed || document.hidden) return;
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x,targetX,.16);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y,targetY,.16);
    const target = positions[selected];
    dot.position.lerp(target,.22);
    renderer.render(scene,camera);
    if (Math.abs(group.rotation.x-targetX)+Math.abs(group.rotation.y-targetY)>.003 || dot.position.distanceToSquared(target)>.0004) request();
  }
  function request() { if (!running && visible && !destroyed && !document.hidden) running = requestAnimationFrame(render); }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = width/height;
    const span = Math.max(3.25,5.15/ratio);
    camera.left = -span*ratio; camera.right = span*ratio;
    camera.top = span; camera.bottom = -span;
    camera.updateProjectionMatrix();
    const scale = Math.min(devicePixelRatio || 1,1.5,Math.sqrt(650000/(width*height)));
    renderer.setSize(Math.max(1,Math.floor(width*scale)),Math.max(1,Math.floor(height*scale)),false);
    request();
  }
  function select(i) {
    selected = i;
    cubes.forEach(({fill,wire,core},index) => {
      const active = index === selected;
      fill.material.opacity = active ? .24 : .075;
      wire.material.opacity = active ? 1 : .56;
      core.material.opacity = active ? 1 : .5;
    });
    request();
  }
  function move(event) {
    if (event.pointerType !== 'mouse') return;
    const box = host.getBoundingClientRect();
    targetY = -.18 + ((event.clientX-box.left)/box.width-.5)*.43;
    targetX = ((event.clientY-box.top)/box.height-.5)*.19;
    request();
  }
  function leave() { targetX = 0; targetY = -.18; request(); }
  function lost(event) { event.preventDefault(); onLost(); }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  host.addEventListener('pointermove',move);
  host.addEventListener('pointerleave',leave);
  document.addEventListener('visibilitychange',request);
  canvas.addEventListener('webglcontextlost',lost);
  resize();
  select(selected);
  return {
    select,
    setVisible(value) {
      visible = value;
      if (!visible && running) { cancelAnimationFrame(running); running = 0; }
      request();
    },
    dispose() {
      destroyed = true;
      if (running) cancelAnimationFrame(running);
      resizeObserver.disconnect();
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',request);
      canvas.removeEventListener('webglcontextlost',lost);
      const resources = new Set();
      scene.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        for (const material of [object.material].flat().filter(Boolean)) resources.add(material);
      });
      resources.add(coreGeo);
      for (const resource of resources) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
