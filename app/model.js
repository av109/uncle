import * as T from "three";
export async function mount(box) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-0.7, 0.7, 0.7, -0.7, 0.1, 10);
  camera.position.z = 3;
  const loader = new T.TextureLoader();
  const maps = await Promise.all(
    ["l0", "l1", "l2", "l3", "seal"].map(async (path) => {
      const t = await loader.loadAsync(
        path === "seal" ? "/uncle-photo.webp" : "/" + path + ".webp",
      );
      t.colorSpace = T.SRGBColorSpace;
      if (path === "seal")
        t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return t;
    }),
  );
  const food = new T.Group();
  scene.add(food);
  const layers = maps.slice(0, 4).map((map, i) => {
    const geo = new T.PlaneGeometry(
      1,
      map.image.height / map.image.width,
      72,
      18,
    );
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k),
        y = pos.getY(k);
      pos.setZ(k, Math.sqrt(Math.max(0, 1 - 4 * x * x)) * (0.14 - 2 * y * y));
    }
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    mesh.renderOrder = 4 - i;
    food.add(mesh);
    return mesh;
  });
  const face = new T.MeshBasicMaterial({ map: maps[4] });
  const coin = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.046, 192), [
    new T.MeshStandardMaterial({ color: 0xc69839, metalness: 0.45 }),
    face,
    face,
  ]);
  scene.add(coin, new T.HemisphereLight(0xffffee, 0x795016, 3));
  const light = new T.DirectionalLight(0xffffff, 3);
  light.position.set(3, 4, 2);
  scene.add(light);
  box.append(renderer.domElement);
  box.classList.add("ready");
  let size = 0,
    last = -1;
  function draw(p) {
    const w = Math.min(
      1900,
      Math.round(
        box.clientWidth * 1.4 * Math.min(Math.max(devicePixelRatio, 1.5), 2),
      ),
    );
    if (size === w && last === p) return;
    if (size !== w) renderer.setSize(w, w, false);
    size = w;
    last = p;
    const s = Math.min(1, p),
      e = Math.max(0, p - 1);
    food.rotation.set(
      0.045 * s,
      0.19 * Math.sin(s * Math.PI),
      0.245 - 0.22 * s,
    );
    food.scale.setScalar((1 - 0.34 * s) * (1 - e));
    layers.forEach((layer, i) => {
      layer.position.set(
        0,
        [0.15, 0.028, -0.069, -0.153][i] + s * [0.31, 0.11, -0.1, -0.285][i],
        0.04 * (3 - i),
      );
      layer.rotation.y = (i - 1.5) * s * 0.063;
    });
    coin.visible = e > 0;
    coin.scale.setScalar(e);
    coin.rotation.order = "ZYX";
    coin.rotation.set(Math.PI / 2, (1 - e) * Math.PI * 2, Math.PI / 2);
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      box.classList.remove("ready");
      renderer.domElement.remove();
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) [o.material].flat().forEach((m) => m.dispose());
      });
      maps.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
