import * as THREE from "https://cdn.skypack.dev/three@0.129.0";
import { OrbitControls } from "https://cdn.skypack.dev/three@0.129.0/examples/jsm/controls/OrbitControls.js";
import { PLANETS_DATA } from "./planetsData.js";
import { initUI, showPlanetCard } from "./ui.js";

// ==========================================
// 1. KHỞI TẠO SCENE, CAMERA, RENDERER
// ==========================================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
camera.position.set(0, 120, 260);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 25;
controls.maxDistance = 800;

// ==========================================
// 2. SKYBOX & ÁNH SÁNG
// ==========================================
const textureLoader = new THREE.TextureLoader();

function loadSkybox() {
  const paths = [
    "../img/skybox/space_ft.png",
    "../img/skybox/space_bk.png",
    "../img/skybox/space_up.png",
    "../img/skybox/space_dn.png",
    "../img/skybox/space_rt.png",
    "../img/skybox/space_lf.png"
  ];
  const materials = paths.map((path) => {
    const tex = textureLoader.load(path);
    return new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide });
  });
  const skybox = new THREE.Mesh(new THREE.BoxGeometry(1500, 1500, 1500), materials);
  scene.add(skybox);
}
loadSkybox();

// Ánh sáng từ Mặt Trời tỏa ra + ánh sáng môi trường nhẹ để nhìn rõ phần tối hành tinh
const pointLight = new THREE.PointLight(0xffffff, 2.2, 1200);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

// ==========================================
// 3. CẤU HÌNH VÀ TẠO MẶT TRỜI + 8 HÀNH TINH
// ==========================================
const PLANET_CONFIGS = [
  { id: "sun",     radius: 20,  orbitRadius: 0,   orbitSpeed: 0,     rotSpeed: 0.15, texture: "../img/sun_hd.jpg", isSun: true },
  { id: "mercury", radius: 2.5, orbitRadius: 36,  orbitSpeed: 1.6,   rotSpeed: 0.25, texture: "../img/mercury_hd.jpg" },
  { id: "venus",   radius: 4.2, orbitRadius: 50,  orbitSpeed: 1.2,   rotSpeed: -0.15, texture: "../img/venus_hd.jpg" },
  { id: "earth",   radius: 4.6, orbitRadius: 68,  orbitSpeed: 1.0,   rotSpeed: 0.8,  texture: "../img/earth_hd.jpg" },
  { id: "mars",    radius: 3.4, orbitRadius: 86,  orbitSpeed: 0.8,   rotSpeed: 0.75, texture: "../img/mars_hd.jpg" },
  { id: "jupiter", radius: 10,  orbitRadius: 118, orbitSpeed: 0.45,  rotSpeed: 1.5,  texture: "../img/jupiter_hd.jpg" },
  { id: "saturn",  radius: 8.5, orbitRadius: 155, orbitSpeed: 0.32,  rotSpeed: 1.3,  texture: "../img/saturn_hd.jpg", hasRing: true },
  { id: "uranus",  radius: 6.2, orbitRadius: 190, orbitSpeed: 0.22,  rotSpeed: -1.0, texture: "../img/uranus_hd.jpg" },
  { id: "neptune", radius: 6.0, orbitRadius: 222, orbitSpeed: 0.18,  rotSpeed: 1.05, texture: "../img/neptune_hd.jpg" }
];

const planetEntities = []; // Lưu thông tin để cập nhật trong vòng lặp
const clickableTargets = []; // Danh sách mesh dùng cho Raycaster

// Vòng sáng chỉ báo hành tinh đang được chọn
const selectionRingGeo = new THREE.RingGeometry(1.25, 1.45, 48);
const selectionRingMat = new THREE.MeshBasicMaterial({
  color: 0x38bdf8,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.9
});
const selectionIndicator = new THREE.Mesh(selectionRingGeo, selectionRingMat);
selectionIndicator.rotation.x = Math.PI / 2;
selectionIndicator.visible = false;
scene.add(selectionIndicator);

function createOrbitRing(radius) {
  const segments = 128;
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18
  });
  const ring = new THREE.Line(geometry, material);
  scene.add(ring);
}

PLANET_CONFIGS.forEach((cfg, index) => {
  const group = new THREE.Group();
  // Góc xuất phát ngẫu nhiên nhẹ để các hành tinh không xếp thẳng hàng cứng nhắc
  const initialAngle = index * 0.9;
  group.position.set(
    Math.cos(initialAngle) * cfg.orbitRadius,
    0,
    Math.sin(initialAngle) * cfg.orbitRadius
  );
  scene.add(group);

  // Vẽ đường quỹ đạo
  if (cfg.orbitRadius > 0) {
    createOrbitRing(cfg.orbitRadius);
  }

  // Tạo Mesh hành tinh
  const geometry = new THREE.SphereGeometry(cfg.radius, 48, 48);
  const texture = textureLoader.load(cfg.texture);
  const material = cfg.isSun
    ? new THREE.MeshBasicMaterial({ map: texture })
    : new THREE.MeshStandardMaterial({ map: texture, roughness: 0.75, metalness: 0.05 });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.planetId = cfg.id;
  group.add(mesh);

  // Vành đai Sao Thổ
  if (cfg.hasRing) {
    const ringGeo = new THREE.RingGeometry(cfg.radius * 1.35, cfg.radius * 2.15, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd6c39c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72
    });
    const saturnRing = new THREE.Mesh(ringGeo, ringMat);
    saturnRing.rotation.x = Math.PI / 2.3;
    saturnRing.userData.planetId = cfg.id;
    group.add(saturnRing);
  }

  // HitMesh vô hình lớn hơn cho các hành tinh nhỏ để dễ chạm trên màn hình điện thoại
  const hitRadius = Math.max(cfg.radius * 1.6, 6.5);
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(hitRadius, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData.planetId = cfg.id;
  group.add(hitMesh);

  clickableTargets.push(hitMesh);

  planetEntities.push({
    id: cfg.id,
    group,
    mesh,
    radius: cfg.radius,
    orbitRadius: cfg.orbitRadius,
    orbitSpeed: cfg.orbitSpeed,
    rotSpeed: cfg.rotSpeed,
    angle: initialAngle
  });
});

// ==========================================
// 4. GIAI ĐOẠN 4: RAYCASTER CHỌN HÀNH TINH
// ==========================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
let selectedEntity = null;

function selectPlanetById(planetId) {
  const data = PLANETS_DATA[planetId];
  const entity = planetEntities.find((item) => item.id === planetId);
  if (!data || !entity) return;

  selectedEntity = entity;
  selectionIndicator.visible = true;
  selectionIndicator.scale.setScalar(entity.radius);
  showPlanetCard(data);
}

function clearSelection() {
  selectedEntity = null;
  selectionIndicator.visible = false;
}

// Ghi nhận vị trí bắt đầu chạm/click
renderer.domElement.addEventListener("pointerdown", (event) => {
  pointerDownPos.x = event.clientX;
  pointerDownPos.y = event.clientY;
});

// Chỉ raycast khi khoảng cách di chuyển <= 5px (tránh nhầm khi xoay OrbitControls)
renderer.domElement.addEventListener("pointerup", (event) => {
  const dx = event.clientX - pointerDownPos.x;
  const dy = event.clientY - pointerDownPos.y;
  const moveDistance = Math.hypot(dx, dy);

  if (moveDistance > 5) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const intersects = raycaster.intersectObjects(clickableTargets, false);

  if (intersects.length > 0) {
    const planetId = intersects[0].object.userData.planetId;
    selectPlanetById(planetId);
  }
});

// ==========================================
// 5. GIAI ĐOẠN 4: TỐC ĐỘ MÔ PHỎNG & VÒNG LẶP
// ==========================================
let simulationSpeed = 1; // Mặc định 1x
const clock = new THREE.Clock();

initUI({
  onSpeedChange: (newSpeed) => {
    simulationSpeed = newSpeed;
  },
  onCloseCard: () => {
    clearSelection();
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const effectiveDelta = delta * simulationSpeed;

  planetEntities.forEach((entity) => {
    // 1. Tự quay quanh trục
    entity.mesh.rotation.y += entity.rotSpeed * effectiveDelta;

    // 2. Quay quanh Mặt Trời theo quỹ đạo
    if (entity.orbitRadius > 0) {
      entity.angle += entity.orbitSpeed * 0.35 * effectiveDelta;
      entity.group.position.x = Math.cos(entity.angle) * entity.orbitRadius;
      entity.group.position.z = Math.sin(entity.angle) * entity.orbitRadius;
    }
  });

  // Giữ vòng sáng chọn hành tinh bám theo hành tinh đang di chuyển
  if (selectedEntity) {
    selectionIndicator.position.copy(selectedEntity.group.position);
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();