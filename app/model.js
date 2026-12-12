import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Texture,
  TextureLoader,
  SRGBColorSpace,
  Group,
  PlaneGeometry,
  Mesh,
  MeshBasicMaterial,
  CylinderGeometry,
  MeshStandardMaterial,
  HemisphereLight,
  DirectionalLight,
} from "three";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

function waitForImage(img) {
  if (img && img.complete && img.naturalWidth > 0) {
    return Promise.resolve(img);
  }
  return new Promise((resolve, reject) => {
    if (!img) return reject(new Error("Missing image"));
    const onLoad = () => {
      cleanup();
      resolve(img);
    };
    const onError = (err) => {
      cleanup();
      reject(err);
    };
    const cleanup = () => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
    img.addEventListener("load", onLoad, { once: true });
    img.addEventListener("error", onError, { once: true });
  });
}

async function loadTexture(img, fallbackUrl, renderer, isSeal) {
  let tex;
  try {
    const readyImg = await waitForImage(img);
    tex = new Texture(readyImg);
    tex.needsUpdate = true;
  } catch {
    const loader = new TextureLoader();
    tex = await loader.loadAsync(fallbackUrl);
  }
  tex.colorSpace = SRGBColorSpace;
  if (isSeal) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  return tex;
}

export async function mount(box) {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-0.7, 0.7, 0.7, -0.7, 0.1, 10);
  camera.position.z = 3;

  const fallbackImgs = box.querySelectorAll(".fallback img");
  const coinImg = box.querySelector(".coin");

  const maps = await Promise.all([
    ...[0, 1, 2, 3].map((i) =>
      loadTexture(fallbackImgs[i], `${BASE}/l${i}.webp`, renderer, false),
    ),
    loadTexture(coinImg, `${BASE}/uncle-photo.webp`, renderer, true),
  ]);

  const food = new Group();
  scene.add(food);

  const layers = maps.slice(0, 4).map((map, i) => {
    const geo = new PlaneGeometry(
      1,
      map.image.height / map.image.width,
      36,
      10,
    );
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k);
      const y = pos.getY(k);
      pos.setZ(k, Math.sqrt(Math.max(0, 1 - 4 * x * x)) * (0.14 - 2 * y * y));
    }
    geo.computeVertexNormals();
    const mesh = new Mesh(
      geo,
      new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    mesh.renderOrder = 4 - i;
    food.add(mesh);
    return mesh;
  });

  const face = new MeshBasicMaterial({ map: maps[4] });
  const coin = new Mesh(new CylinderGeometry(0.35, 0.35, 0.046, 96), [
    new MeshStandardMaterial({ color: 0xc69839, metalness: 0.45 }),
    face,
    face,
  ]);
  scene.add(coin, new HemisphereLight(0xffffee, 0x795016, 3));
  const light = new DirectionalLight(0xffffff, 3);
  light.position.set(3, 4, 2);
  scene.add(light);

  box.append(renderer.domElement);
  box.classList.add("ready");

  let size = 0;
  let last = -1;

  function draw(p) {
    const w = Math.min(
      1200,
      Math.round(
        box.clientWidth * 1.4 * Math.min(Math.max(devicePixelRatio, 1), 1.5),
      ),
    );
    if (size === w && last === p) return;
    if (size !== w) renderer.setSize(w, w, false);
    size = w;
    last = p;

    const s = Math.min(1, p);
    const e = Math.max(0, p - 1);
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
