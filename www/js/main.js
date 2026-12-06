import * as THREE from 'three';

// SCENE
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffd8a8, 60, 220);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 2.2, -8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0xffc98b);
document.body.appendChild(renderer.domElement);

// PFLV GOLDEN SUNSET LIGHTING
const sunLight = new THREE.DirectionalLight(0xffddaa, 1.6);
sunLight.position.set(70, 45, 20);
scene.add(sunLight);
const ambient = new THREE.AmbientLight(0xffebcd, 0.55);
scene.add(ambient);

// LOW POLY HILLS & GROUND
const groundGeo = new THREE.PlaneGeometry(400, 400, 40, 40);
const groundMat = new THREE.MeshLambertMaterial({ color: 0x7daa69 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// SIMPLE ROAD
function createRoadSegment(x, z, rot) {
    const roadGeo = new THREE.BoxGeometry(14, 0.22, 42);
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x444444 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.position.set(x, 0, z);
    road.rotation.y = rot;
    scene.add(road);
    return road;
}
createRoadSegment(0, 0, 0);
createRoadSegment(32, 0, Math.PI / 6);
createRoadSegment(55, 22, Math.PI / 2.4);

// LOW POLY SIMPLIFIED CAR
const car = new THREE.Group();
const bodyGeo = new THREE.BoxGeometry(4.2, 1.6, 2.1);
const bodyMat = new THREE.MeshLambertMaterial({ color: 0xff9944 });
const carBody = new THREE.Mesh(bodyGeo, bodyMat);
carBody.position.y = 0.8;
car.add(carBody);
const wheelGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.65, 8);
const wheelMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
const wheelPositions = [[1.6, 0, 1.1], [-1.6, 0, 1.1], [1.6, 0, -1.1], [-1.6, 0, -1.1]];
wheelPositions.forEach(p => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(p[0], p[1], p[2]);
    car.add(w);
});
scene.add(car);
car.position.set(0, 0, 20);

// CAR PHYSICS
let speed = 0;
const maxSpeed = 3.2;
const accelRate = 0.018;
const brakeRate = 0.045;
let accelerating = false;
let braking = false;

document.getElementById('accelerate').addEventListener('pointerdown', () => accelerating = true);
document.getElementById('accelerate').addEventListener('pointerup', () => accelerating = false);
document.getElementById('brake').addEventListener('pointerdown', () => braking = true);
document.getElementById('brake').addEventListener('pointerup', () => braking = false);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);

    if (accelerating && speed < maxSpeed) speed += accelRate;
    if (braking && speed > 0) speed -= brakeRate;
    if (!accelerating && !braking && speed > 0) speed -= 0.004;

    car.position.z -= speed;
    camera.position.z = car.position.z + 8;
    camera.lookAt(car.position.x, car.position.y, car.position.z - 15);

    renderer.render(scene, camera);
}
animate();
