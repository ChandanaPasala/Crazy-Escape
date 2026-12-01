import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const diamonds = [];
// DIAMOND RECYCLING SETTINGS
const DIAMOND_RECYCLE_DISTANCE = 100;
const diamondSparkles = [];
// POWER-UP PARTICLES

const powerUpParticles = [];
// DIAMOND COMBO SYSTEM

let diamondCombo = 0;
let comboBonus = 0;
let comboResetTimer;
let diamondsCollected = 0;
let coinsCollected = 0;

const diamondCounter = document.getElementById("diamondCounter");
const comboCounter = document.getElementById("comboCounter");
// POWER-UP HUD ELEMENTS

const shieldHUD = document.getElementById("shieldHUD");
const shieldTime = document.getElementById("shieldTime");

const speedHUD = document.getElementById("speedHUD");
const speedTime = document.getElementById("speedTime");
// POWER-UP PROGRESS BARS

const shieldBar = document.getElementById("shieldBar");
const speedBar = document.getElementById("speedBar");
const shieldMessage = document.getElementById("shield-message");
const speedMessage = document.getElementById("speed-message");
const lifeMessage = document.getElementById("life-message");
// COIN COLLECTION SOUND
function playCoinSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(900, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
        1500,
        audioContext.currentTime + 0.12
    );

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.2
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
}
// DIAMOND COLLECTION SOUND

function playDiamondSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
        1400,
        audioContext.currentTime + 0.25
    );

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.4
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.4);
}

// SHIELD COLLECTION SOUND
function playShieldSound() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
}

// SPEED BOOST SOUND
function playSpeedSound() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(250, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
}

// GAME OVER SOUND
function playGameOverSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sawtooth";

    oscillator.frequency.setValueAtTime(
        400,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        80,
        audioContext.currentTime + 1
    );

    gain.gain.setValueAtTime(
        0.4,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 1
    );

    oscillator.start();

    oscillator.stop(audioContext.currentTime + 1);
}

// EXTRA LIFE SOUND
function playLifeSound() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "triangle";
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.setValueAtTime(800, ctx.currentTime + 0.15);
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
}


// FUNNY CARTOON BACKGROUND MUSIC

const musicContext = new (
    window.AudioContext || window.webkitAudioContext
)();

let musicPlaying = false;
let musicTimer = null;
let musicIndex = 0;

const musicButton = document.getElementById("music-toggle");

// Funny playful game melody
const funnyMelody = [
    523, 659, 784, 659,
    523, 784, 880, 784,
    659, 523, 440, 523,
    659, 784, 659, 523,

    784, 880, 1046, 880,
    784, 659, 784, 880,
    659, 784, 523, 659,
    440, 523, 659, 523
];

// TRACK ACTIVE BACKGROUND MUSIC SOUNDS
const activeMusicOscillators = [];

// PLAY ONE FUNNY NOTE
function playFunnyNote(frequency, duration, type, volume) {

    const oscillator = musicContext.createOscillator();
    const gain = musicContext.createGain();

    activeMusicOscillators.push(oscillator);

    oscillator.onended = () => {
        const index = activeMusicOscillators.indexOf(oscillator);

        if (index !== -1) {
            activeMusicOscillators.splice(index, 1);
        }
    };

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    oscillator.connect(gain);
    gain.connect(musicContext.destination);

    const now = musicContext.currentTime;

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    oscillator.start(now);
    oscillator.stop(now + duration);
}

// START BACKGROUND MUSIC
async function startBackgroundMusic() {

    await musicContext.resume();

    if (musicPlaying) return;

    musicPlaying = true;

    const musicIcon = document.getElementById("musicToggleButton");
    if (musicIcon) musicIcon.textContent = "🔊";

    if (musicButton) musicButton.textContent = "🔇";

    musicTimer = setInterval(() => {

        const note = funnyMelody[musicIndex];

        playFunnyNote(note, 0.19, "square", 0.045);

        if (musicIndex % 4 === 0) {
            playFunnyNote(130, 0.3, "triangle", 0.06);
        }

        musicIndex++;

        if (musicIndex >= funnyMelody.length) {
            musicIndex = 0;
        }

    }, 220);
}

// STOP BACKGROUND MUSIC
function stopBackgroundMusic() {

    if (musicTimer !== null) {
        clearInterval(musicTimer);
        musicTimer = null;
    }

    musicPlaying = false;
    // STOP ALL ACTIVE MUSIC SOUNDS
activeMusicOscillators.forEach(oscillator => {
    try {
        oscillator.stop();
    } catch (error) {
        // Already stopped
    }
});

activeMusicOscillators.length = 0;
musicContext.suspend();

    const musicIcon = document.getElementById("musicToggleButton");
    if (musicIcon) musicIcon.textContent = "🔇";

    if (musicButton) musicButton.textContent = "🎵";
}

// LOADING PAGE START BUTTON
document.getElementById("loadingStartButton")
    .addEventListener("click", async () => {

        await startBackgroundMusic();

        // HIDE ALL OTHER MENUS
        document.getElementById("loading-screen").style.display = "none";
        document.getElementById("game-header").style.display = "none";
document.getElementById("mobile-controls").style.display = "none";
        document.getElementById("enemy-character-menu").style.display = "none";
        document.getElementById("environment-menu").style.display = "none";
        document.getElementById("speed-menu").style.display = "none";

        // OPEN PLAYER SELECTION
        document.getElementById("player-character-menu").style.display = "flex";

    });

// PAUSE MENU MUSIC TOGGLE
document.getElementById("musicToggleButton")
    .addEventListener("click", async () => {

        if (musicPlaying) {
            stopBackgroundMusic();
        } else {
            await startBackgroundMusic();
        }

    });

// HOME BUTTON
document.getElementById("homeButton").addEventListener("click", () => {

    stopBackgroundMusic();

    gamePaused = true;

    document.getElementById("pause-overlay").style.display = "none";
    document.getElementById("game-header").style.display = "none";
document.getElementById("mobile-controls").style.display = "none";

    document.getElementById("loading-screen").style.display = "none";
    document.getElementById("enemy-character-menu").style.display = "none";
    document.getElementById("environment-menu").style.display = "none";
    document.getElementById("speed-menu").style.display = "none";

    document.getElementById("player-character-menu").style.display = "flex";

});

// GAME OVER HOME BUTTON
document.getElementById("gameOverHomeButton")
    .addEventListener("click", () => {

        document.getElementById("game-over").style.display = "none";

        document.getElementById("enemy-character-menu").style.display = "none";
        document.getElementById("environment-menu").style.display = "none";
        document.getElementById("speed-menu").style.display = "none";

        document.getElementById("player-character-menu").style.display = "flex";
    });

function playJumpSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
        300,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        750,
        audioContext.currentTime + 0.15
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        180,
        audioContext.currentTime + 0.4
    );

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.4
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.4);
}

function playChickenSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "square";

    oscillator.frequency.setValueAtTime(
        600,
        audioContext.currentTime
    );

    oscillator.frequency.setValueAtTime(
        400,
        audioContext.currentTime + 0.12
    );

    oscillator.frequency.setValueAtTime(
        550,
        audioContext.currentTime + 0.24
    );

    gain.gain.setValueAtTime(
        0.15,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.4
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.4);
}
// CHICKEN ATTACK SOUND
function playChickenAttackSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sawtooth";

    oscillator.frequency.setValueAtTime(
        900,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        250,
        audioContext.currentTime + 0.3
    );

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.3
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
}

// LION ROAR SOUND
function playLionRoarSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sawtooth";

    oscillator.frequency.setValueAtTime(
        180,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        65,
        audioContext.currentTime + 0.8
    );

    gain.gain.setValueAtTime(
        0.3,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.8
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.8);
}

// 1. CREATE THE SCENE
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 70, 180);

// 2. CREATE THE CAMERA
const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

camera.position.set(0, 5, -10);
camera.lookAt(0, 1, 5);

// 3. CREATE THE RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "low-power"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
renderer.domElement.id = "gameCanvas";
document.body.appendChild(renderer.domElement);
// CHICKEN ATTACK SCREEN SHAKE
function shakeGameScreen() {
    const canvas = document.getElementById("gameCanvas");

    canvas.classList.remove("shake");

    void canvas.offsetWidth;

    canvas.classList.add("shake");
}
// PANDA FEAR REACTION
function pandaFearReaction() {

    if (gameOver || !gameStarted) return;

    // TURN PANDA HEAD TOWARDS CAMERA
    pandaHead.rotation.y = Math.PI;

    setTimeout(() => {
        pandaHead.rotation.y = 0;
    }, 1000);
}
// 4. LIGHTING
const ambientLight = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 1.5);
sunlight.position.set(5, 10, -5);
scene.add(sunlight);

// 5. CREATE MATERIALS
const greenMaterial = new THREE.MeshLambertMaterial({
    color: 0x55bb55
});

const roadMaterial = new THREE.MeshLambertMaterial({
    color: 0x444455
});

const whiteMaterial = new THREE.MeshLambertMaterial({
    color: 0xffffff
});

const blackMaterial = new THREE.MeshLambertMaterial({
    color: 0x171717
});

// 6. CREATE THE LONG GROUND


// ENDLESS WORLD GROUND
const ground = new THREE.Mesh(
    new THREE.BoxGeometry(100, 1, 100000),
    greenMaterial
);

ground.position.set(0, -0.6, 50000);
scene.add(ground);


// 7. CREATE THE LONG ROAD

// ENDLESS ROAD
const road = new THREE.Mesh(
    new THREE.BoxGeometry(9, 0.2, 100000),
    roadMaterial
);

road.position.set(0, 0, 50000);
scene.add(road);


// OPTIMIZED ROAD MARKINGS
const markingGeometry = new THREE.BoxGeometry(0.15, 0.03, 3);

const markingCount = 8334;

const markingMesh = new THREE.InstancedMesh(
    markingGeometry,
    whiteMaterial,
    markingCount
);

const dummy = new THREE.Object3D();

for (let i = 0; i < markingCount; i++) {

    dummy.position.set(0, 0.12, i * 12);
    dummy.updateMatrix();

    markingMesh.setMatrixAt(i, dummy.matrix);
}

scene.add(markingMesh);

// 9. CREATE TREES
const treeGroups = [];
const lavaPools = [];
// VOLCANO LAVA SPARKS
const lavaSparks = new THREE.Group();
scene.add(lavaSparks);

const sparkMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6600
});

for (let i = 0; i < 12; i++) {
    const spark = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 4, 4),
        sparkMaterial
    );

    spark.position.set(
        Math.random() * 24 - 12,
        Math.random() * 5,
        Math.random() * 80 - 40
    );

    lavaSparks.add(spark);
}

lavaSparks.visible = false;

const forestScenery = new THREE.Group();
const desertScenery = new THREE.Group();
const snowScenery = new THREE.Group();
const volcanoScenery = new THREE.Group();

// Add scenery groups to the scene
scene.add(forestScenery);
scene.add(desertScenery);
scene.add(snowScenery);
scene.add(volcanoScenery);

// Initially hide all special scenery
forestScenery.visible = false;
desertScenery.visible = false;
snowScenery.visible = false;
volcanoScenery.visible = false;

// SNOWFALL SYSTEM
const snowParticles = new THREE.Group();
scene.add(snowParticles);

const snowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff
});

for (let i = 0; i < 100; i++) {
    const snow = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 4, 4),
        snowMaterial
    );

    snow.position.set(
        Math.random() * 24 - 12,
        Math.random() * 12 + 2,
        Math.random() * 80 - 40
    );

    snowParticles.add(snow);
}

snowParticles.visible = false;
// DESERT SANDSTORM
const sandParticles = new THREE.Group();
scene.add(sandParticles);

const sandMaterial = new THREE.MeshBasicMaterial({
    color: 0xd9a45b
});

for (let i = 0; i < 40; i++) {
    const sand = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 4, 4),
        sandMaterial
    );

    sand.position.set(
        Math.random() * 24 - 12,
        Math.random() * 5 + 1,
        Math.random() * 80 - 40
    );

    sandParticles.add(sand);
}

sandParticles.visible = false;
// FOREST FALLING LEAVES
const fallingLeaves = new THREE.Group();
scene.add(fallingLeaves);

const leafColors = [
    0x228b22,
    0x66bb6a,
    0xffa500,
    0xffd700
];

for (let i = 0; i < 30; i++) {
    const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 5, 4),
        new THREE.MeshBasicMaterial({
            color: leafColors[i % leafColors.length]
        })
    );

    leaf.scale.set(1.5, 0.35, 0.7);

    leaf.position.set(
        Math.random() * 24 - 12,
        Math.random() * 10 + 2,
        Math.random() * 80 - 40
    );

    fallingLeaves.add(leaf);
}

fallingLeaves.visible = false;

function createTree(x, z) {

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.3, 1.5, 6),
        new THREE.MeshLambertMaterial({ color: 0x80502a })
    );

    trunk.position.y = 0.75;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.2, 2.5, 6),
        new THREE.MeshLambertMaterial({ color: 0x168c45 })
    );

    leaves.position.y = 2.4;
    tree.add(leaves);

    tree.position.set(x, 0, z);
    scene.add(tree);
    treeGroups.push(tree);
}

// GENERATE FOREST TREES THROUGHOUT THE LONG ROAD

for (let z = 5; z < 3000; z += 30) {
    createTree(-8, z);
    createTree(8, z);
}

// ENDLESS TREE RECYCLING
function recycleTrees() {

    for (const tree of treeGroups) {

        if (tree.position.z < panda.position.z - 20) {

            tree.position.z =
                panda.position.z + 100 + Math.random() * 150;
        }
    }
}

// ==================================
// UNIQUE WORLD SCENERY
// ==================================

// 1. DESERT CACTUS
function createCactus(x, z) {
    const cactus = new THREE.Group();

    const green = new THREE.MeshLambertMaterial({ color: 0x238b45 });

    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.3, 2.5, 6),
        green
    );
    body.position.y = 1.25;
    cactus.add(body);

    const arm1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 1, 6),
        green
    );
    arm1.position.set(0.4, 1.3, 0);
    arm1.rotation.z = -1.2;
    cactus.add(arm1);

    const arm2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.9, 6),
        green
    );
    arm2.position.set(-0.4, 1.7, 0);
    arm2.rotation.z = 1.2;
    cactus.add(arm2);

    cactus.position.set(x, 0, z);
    desertScenery.add(cactus);
}

// 2. SNOW PINE TREE
function createSnowTree(x, z) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.25, 1.2, 5),
        new THREE.MeshLambertMaterial({ color: 0x654321 })
    );
    trunk.position.y = 0.6;
    tree.add(trunk);

    const snow = new THREE.Mesh(
        new THREE.ConeGeometry(1.3, 3, 6),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    snow.position.y = 2.3;
    tree.add(snow);

    tree.position.set(x, 0, z);
    snowScenery.add(tree);
}

// 3. VOLCANO ROCK
function createLavaRock(x, z) {
    const rock = new THREE.Group();

    const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.MeshLambertMaterial({ color: 0x292323 })
    );
    stone.position.y = 0.6;
    stone.scale.set(1.2, 0.8, 1);
    rock.add(stone);

    const lava = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 5, 4),
        new THREE.MeshBasicMaterial({ color: 0xff4500 })
    );
    lava.position.set(0, 1.1, 0.2);
    rock.add(lava);

    rock.position.set(x, 0, z);
    volcanoScenery.add(rock);
}

// 4. FOREST BUSH
function createForestBush(x, z) {
    const bush = new THREE.Group();

    const material = new THREE.MeshLambertMaterial({
        color: 0x08752c
    });

    for (let i = 0; i < 3; i++) {
        const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.7, 6, 5),
            material
        );

        leaf.position.set((i - 1) * 0.55, 0.5, 0);
        bush.add(leaf);
    }

    bush.position.set(x, 0, z);
    forestScenery.add(bush);
}


// DESERT SAND DUNES
function createSandDune(x, z) {
    const dune = new THREE.Mesh(
        new THREE.SphereGeometry(1, 7, 5),
        new THREE.MeshLambertMaterial({ color: 0xe5bd78 })
    );

    dune.scale.set(4, 0.45, 2.5);
    dune.position.set(x, 0.05, z);
    desertScenery.add(dune);
}

// SNOW MOUNDS
function createSnowMound(x, z) {
    const mound = new THREE.Mesh(
        new THREE.SphereGeometry(1, 7, 5),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
    );

    mound.scale.set(3.5, 0.6, 2.5);
    mound.position.set(x, 0.1, z);
    snowScenery.add(mound);
}

// GLOWING LAVA POOLS
function createLavaPool(x, z) {
    const pool = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 2.3, 0.12, 8),
        new THREE.MeshBasicMaterial({
    color: 0xff3300,
    transparent: true,
    opacity: 1
})
    );

    pool.position.set(x, 0.05, z);
    volcanoScenery.add(pool);
    lavaPools.push(pool);
}


// GENERATE ALL FOUR WORLD SCENERIES

for (let z = 12; z < 3000; z += 60) {

    // FOREST
    createForestBush(-11, z);
    createForestBush(11, z);

    // DESERT
    createCactus(-12, z);
    createCactus(12, z + 10);

    // SNOW
    createSnowTree(-12, z);
    createSnowTree(12, z + 10);

    // VOLCANO
    createLavaRock(-12, z);
    createLavaRock(12, z + 10);

    // SPECIAL WORLD OBJECTS
    createSandDune(-19, z);
    createSnowMound(19, z + 10);
    createLavaPool(-19, z + 15);
}


// ENDLESS WORLD SCENERY RECYCLING
function recycleWorldScenery() {

    const sceneryGroups = [
        forestScenery,
        desertScenery,
        snowScenery,
        volcanoScenery
    ];

    for (const group of sceneryGroups) {

        for (const object of group.children) {

            if (object.position.z < panda.position.z - 20) {

                object.position.z =
                    panda.position.z + 100 + Math.random() * 150;
            }
        }
    }
}


// 10. CREATE CLOUDS
const cloudGroups = [];

function createCloud(x, y, z) {

    const cloud = new THREE.Group();

    const cloudMaterial = new THREE.MeshLambertMaterial({
        color: 0xffffff
    });

    for (let i = 0; i < 3; i++) {

        const part = new THREE.Mesh(
            new THREE.SphereGeometry(1, 7, 6),
            cloudMaterial
        );

        part.position.set(i * 0.9, i % 2 * 0.3, 0);
        part.scale.set(1.1, 0.7, 0.8);

        cloud.add(part);
    }

    cloud.position.set(x, y, z);
scene.add(cloud);

cloudGroups.push(cloud);
}

// CREATE CLOUDS THROUGHOUT THE LONG ROAD

for (let z = 10; z < 3000; z += 60) {
    createCloud(-12, 9, z);
    createCloud(12, 10, z + 15);
}

// 11. CREATE OUR PANDA
const panda = new THREE.Group();

// Panda body
const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 8),
    whiteMaterial
);

body.position.y = 1;
body.scale.set(0.8, 1.2, 0.7);
panda.add(body);

// PANDA HEAD GROUP
const pandaHead = new THREE.Group();
panda.add(pandaHead);

// Panda head
const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 12, 10),
    whiteMaterial
);

head.position.y = 2.1;
pandaHead.add(head);

// Panda ears
// TRACK PANDA FACE PARTS
const pandaFaceParts = [];

// Panda ears
function addPandaPart(geometry, material, x, y, z, scale) {

    const part = new THREE.Mesh(geometry, material);

    part.position.set(x, y, z);
    part.scale.set(scale[0], scale[1], scale[2]);

    pandaHead.add(part);

pandaFaceParts.push(part);

return part;
}

addPandaPart(
    new THREE.SphereGeometry(0.25, 8, 6),
    blackMaterial, -0.48, 2.55, 0, [1, 1, 0.6]
);

addPandaPart(
    new THREE.SphereGeometry(0.25, 8, 6),
    blackMaterial, 0.48, 2.55, 0, [1, 1, 0.6]
);

// PANDA EYES
const pandaLeftEye = addPandaPart(
    new THREE.SphereGeometry(0.16, 8, 6),
    blackMaterial, -0.25, 2.2, 0.53, [1, 1.2, 0.5]
);

const pandaRightEye = addPandaPart(
    new THREE.SphereGeometry(0.16, 8, 6),
    blackMaterial, 0.25, 2.2, 0.53, [1, 1.2, 0.5]
);

// Panda nose
addPandaPart(
    new THREE.SphereGeometry(0.12, 8, 6),
    blackMaterial, 0, 2.02, 0.62, [1, 0.8, 0.7]
);

// Panda arms

 // Panda arms with animation support

const pandaArms = [];

for (let side of [-1, 1]) {

    const armGroup = new THREE.Group();

    armGroup.position.set(side * 0.62, 1.45, 0);

    const arm = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 8, 6),
        blackMaterial
    );

    arm.position.y = -0.3;
    arm.scale.set(0.8, 1.5, 0.8);

    armGroup.add(arm);
    panda.add(armGroup);

    pandaArms.push(armGroup);
}

// Panda legs with animation support

const pandaLegs = [];

for (let side of [-1, 1]) {

    const legGroup = new THREE.Group();

    legGroup.position.set(side * 0.28, 0.5, 0);

    const leg = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 8, 6),
        blackMaterial
    );

    leg.position.y = -0.15;
    leg.scale.set(1, 1.2, 1);

    legGroup.add(leg);
    panda.add(legGroup);

    pandaLegs.push(legGroup);
}

panda.position.set(0, 0, 2);
scene.add(panda);

// SELECTED PLAYER CHARACTER
let activePlayerCharacter = "panda";

// PLAYER CHARACTER MATERIALS
const foxMaterial = new THREE.MeshStandardMaterial({
    color: 0xff8c32,
    roughness: 0.8
});

const foxWhiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
});

const bunnyMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2c6d8,
    roughness: 0.8
});

const catMaterial = new THREE.MeshStandardMaterial({
    color: 0xffc857,
    roughness: 0.8
});

const pinkMaterial = new THREE.MeshStandardMaterial({
    color: 0xff8fa3
});

// ==================================
// REAL 3D FOX CHARACTER
// ==================================

const foxModel = new THREE.Group();
panda.add(foxModel);

// FOX BODY
const foxBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 12),
    foxMaterial
);

foxBody.position.y = 1;
foxBody.scale.set(0.85, 1.15, 0.8);
foxModel.add(foxBody);

// FOX HEAD GROUP
const foxHeadGroup = new THREE.Group();
pandaHead.add(foxHeadGroup);

// FOX HEAD
const foxHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 12),
    foxMaterial
);

foxHead.position.y = 2.1;
foxHeadGroup.add(foxHead);

// FOX POINTED EARS
for (const side of [-1, 1]) {

    const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.7, 8),
        foxMaterial
    );

    ear.position.set(side * 0.38, 2.65, 0);
    ear.rotation.z = side * -0.15;
    foxHeadGroup.add(ear);
}

// FOX WHITE MUZZLE
const foxMuzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 8),
    foxWhiteMaterial
);

foxMuzzle.position.set(0, 1.98, 0.48);
foxMuzzle.scale.set(1, 0.7, 0.8);
foxHeadGroup.add(foxMuzzle);

// FOX NOSE
const foxNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    blackMaterial
);

foxNose.position.set(0, 2.02, 0.73);
foxHeadGroup.add(foxNose);

// FOX EYES
for (const side of [-1, 1]) {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 8),
        blackMaterial
    );

    eye.position.set(side * 0.23, 2.2, 0.5);
    foxHeadGroup.add(eye);
}

// FOX BUSHY TAIL
const foxTail = new THREE.Group();
foxTail.position.set(0, 1.15, -0.55);
foxModel.add(foxTail);

const tailBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 12, 10),
    foxMaterial
);

tailBody.position.z = -0.35;
tailBody.scale.set(0.85, 0.85, 1.7);
foxTail.add(tailBody);

const tailTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 10, 8),
    foxWhiteMaterial
);

tailTip.position.z = -0.9;
foxTail.add(tailTip);

// SAVE ORIGINAL PANDA LIMBS
const originalPandaArms = [...pandaArms];
const originalPandaLegs = [...pandaLegs];

// FOX ARMS
const foxArms = [];

for (const side of [-1, 1]) {

    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.62, 1.45, 0);

    const arm = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 8),
        foxMaterial
    );

    arm.position.y = -0.3;
    arm.scale.set(0.8, 1.5, 0.8);

    armGroup.add(arm);
    foxModel.add(armGroup);

    foxArms.push(armGroup);
    pandaArms.push(armGroup);
}

// FOX LEGS
const foxLegs = [];

for (const side of [-1, 1]) {

    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.28, 0.5, 0);

    const leg = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 10, 8),
        foxMaterial
    );

    leg.position.y = -0.15;
    leg.scale.set(1, 1.2, 1);

    legGroup.add(leg);
    foxModel.add(legGroup);

    foxLegs.push(legGroup);
    pandaLegs.push(legGroup);
}

// HIDE FOX INITIALLY
foxModel.visible = false;
foxHeadGroup.visible = false;

// ==================================
// REAL 3D BUNNY CHARACTER
// ==================================

const bunnyModel = new THREE.Group();
panda.add(bunnyModel);

// BUNNY BODY
const bunnyBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 12),
    bunnyMaterial
);

bunnyBody.position.y = 1;
bunnyBody.scale.set(0.85, 1.15, 0.8);
bunnyModel.add(bunnyBody);

// BUNNY HEAD GROUP
const bunnyHeadGroup = new THREE.Group();
pandaHead.add(bunnyHeadGroup);

// BUNNY HEAD
const bunnyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 12),
    bunnyMaterial
);

bunnyHead.position.y = 2.1;
bunnyHeadGroup.add(bunnyHead);

// LONG BUNNY EARS
const bunnyEars = [];

for (const side of [-1, 1]) {

    const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        bunnyMaterial
    );

    ear.position.set(side * 0.3, 2.75, 0);
    ear.scale.set(0.8, 2.2, 0.65);

    bunnyHeadGroup.add(ear);
    bunnyEars.push(ear);

    // PINK INNER EAR
    const innerEar = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        pinkMaterial
    );

    innerEar.position.set(side * 0.3, 2.77, 0.12);
    innerEar.scale.set(0.65, 1.7, 0.4);

    bunnyHeadGroup.add(innerEar);
}

// BUNNY EYES
for (const side of [-1, 1]) {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        blackMaterial
    );

    eye.position.set(side * 0.23, 2.2, 0.5);
    bunnyHeadGroup.add(eye);
}

// BUNNY NOSE
const bunnyNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    pinkMaterial
);

bunnyNose.position.set(0, 2.02, 0.58);
bunnyHeadGroup.add(bunnyNose);

// FLUFFY BUNNY TAIL
const bunnyTail = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 12, 10),
    foxWhiteMaterial
);

bunnyTail.position.set(0, 1, -0.65);
bunnyModel.add(bunnyTail);

// SAVE ORIGINAL LIMBS BEFORE ADDING BUNNY LIMBS
const originalPandaArmsForBunny = [...originalPandaArms];
const originalPandaLegsForBunny = [...originalPandaLegs];

// BUNNY ARMS
const bunnyArms = [];

for (const side of [-1, 1]) {

    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.62, 1.45, 0);

    const arm = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 8),
        bunnyMaterial
    );

    arm.position.y = -0.3;
    arm.scale.set(0.8, 1.5, 0.8);

    armGroup.add(arm);
    bunnyModel.add(armGroup);

    bunnyArms.push(armGroup);
    pandaArms.push(armGroup);
}

// BUNNY LEGS
const bunnyLegs = [];

for (const side of [-1, 1]) {

    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.28, 0.5, 0);

    const leg = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 10, 8),
        bunnyMaterial
    );

    leg.position.y = -0.15;
    leg.scale.set(1, 1.2, 1);

    legGroup.add(leg);
    bunnyModel.add(legGroup);

    bunnyLegs.push(legGroup);
    pandaLegs.push(legGroup);
}

// HIDE BUNNY INITIALLY
bunnyModel.visible = false;
bunnyHeadGroup.visible = false;

// ==================================
// REAL 3D CAT CHARACTER
// ==================================

const catModel = new THREE.Group();
panda.add(catModel);

// CAT BODY
const catBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 12),
    catMaterial
);

catBody.position.y = 1;
catBody.scale.set(0.85, 1.15, 0.8);
catModel.add(catBody);

// CAT HEAD GROUP
const catHeadGroup = new THREE.Group();
pandaHead.add(catHeadGroup);

// CAT HEAD
const catHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 12),
    catMaterial
);

catHead.position.y = 2.1;
catHeadGroup.add(catHead);

// CAT POINTED EARS
for (const side of [-1, 1]) {

    const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.23, 0.6, 8),
        catMaterial
    );

    ear.position.set(side * 0.38, 2.65, 0);
    catHeadGroup.add(ear);

    const innerEar = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.4, 8),
        pinkMaterial
    );

    innerEar.position.set(side * 0.38, 2.65, 0.12);
    catHeadGroup.add(innerEar);
}

// CAT EYES
const catEyes = [];

for (const side of [-1, 1]) {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 8),
        blackMaterial
    );

    eye.position.set(side * 0.23, 2.2, 0.5);
    eye.scale.set(0.8, 1.3, 0.6);

    catHeadGroup.add(eye);
    catEyes.push(eye);
}

// CAT NOSE
const catNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    pinkMaterial
);

catNose.position.set(0, 2.02, 0.58);
catHeadGroup.add(catNose);

// CAT WHISKERS
for (const side of [-1, 1]) {

    const whisker = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.025, 0.025),
        blackMaterial
    );

    whisker.position.set(side * 0.35, 2.02, 0.58);
    whisker.rotation.z = side * 0.12;

    catHeadGroup.add(whisker);
}

// LONG CAT TAIL
const catTail = new THREE.Group();
catTail.position.set(0, 1, -0.55);
catModel.add(catTail);

const tailSegment = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 0.9, 10),
    catMaterial
);

tailSegment.rotation.x = Math.PI / 2;
tailSegment.position.z = -0.4;
catTail.add(tailSegment);

// CAT ARMS
const catArms = [];

for (const side of [-1, 1]) {

    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.62, 1.45, 0);

    const arm = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 8),
        catMaterial
    );

    arm.position.y = -0.3;
    arm.scale.set(0.8, 1.5, 0.8);

    armGroup.add(arm);
    catModel.add(armGroup);

    catArms.push(armGroup);
    pandaArms.push(armGroup);
}

// CAT LEGS
const catLegs = [];

for (const side of [-1, 1]) {

    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.28, 0.5, 0);

    const leg = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 10, 8),
        catMaterial
    );

    leg.position.y = -0.15;
    leg.scale.set(1, 1.2, 1);

    legGroup.add(leg);
    catModel.add(legGroup);

    catLegs.push(legGroup);
    pandaLegs.push(legGroup);
}

// HIDE CAT INITIALLY
catModel.visible = false;
catHeadGroup.visible = false;

// SAVE ORIGINAL PANDA COLORS
const pandaOriginalColors = [];

panda.traverse((part) => {
    if (part.isMesh && part.material) {

        const materials = Array.isArray(part.material)
            ? part.material
            : [part.material];

        materials.forEach((material) => {
            if (material.color) {
                pandaOriginalColors.push({
                    material: material,
                    color: material.color.clone()
                });
            }
        });
    }
});


// SWITCH BETWEEN ALL PLAYER CHARACTERS
function applyPlayerCharacter(character) {


// UPDATE READY AND PAUSE MESSAGES
const playerNames = {
    panda: "Panda 🐼",
    fox: "Fox 🦊",
    bunny: "Bunny 🐰",
    cat: "Cat 🐱"
};

const playerName = playerNames[character];
const playerEmojis = {
    panda: "🐼",
    fox: "🦊",
    bunny: "🐰",
    cat: "🐱"
};

document.getElementById("readyTitle").textContent =
    `${playerEmojis[character]} READY FOR CRAZY ESCAPE?`;

document.getElementById("readyDescription").textContent =
    `Your world is ready. Help ${playerName} escape!`;

document.getElementById("pauseDescription").textContent =
    `Take a little break, ${playerName}!`;



    activePlayerCharacter = character;

    const isFox = character === "fox";
    const isBunny = character === "bunny";
    const isCat = character === "cat";

    // PANDA BODY AND FACE
    body.visible = !isFox && !isBunny && !isCat;
    head.visible = !isFox && !isBunny && !isCat;

    pandaFaceParts.forEach(part => {
        part.visible = !isFox && !isBunny && !isCat;
    });

    // FOX
    foxModel.visible = isFox;
    foxHeadGroup.visible = isFox;

    // BUNNY
    bunnyModel.visible = isBunny;
    bunnyHeadGroup.visible = isBunny;

    // CAT
    catModel.visible = isCat;
    catHeadGroup.visible = isCat;

    // PANDA LIMBS
    originalPandaArms.forEach(arm => {
        arm.visible = !isFox && !isBunny && !isCat;
    });

    originalPandaLegs.forEach(leg => {
        leg.visible = !isFox && !isBunny && !isCat;
    });

    // FOX LIMBS
    foxArms.forEach(arm => {
        arm.visible = isFox;
    });

    foxLegs.forEach(leg => {
        leg.visible = isFox;
    });

    // BUNNY LIMBS
    bunnyArms.forEach(arm => {
        arm.visible = isBunny;
    });

    bunnyLegs.forEach(leg => {
        leg.visible = isBunny;
    });

    // CAT LIMBS
    catArms.forEach(arm => {
        arm.visible = isCat;
    });

    catLegs.forEach(leg => {
        leg.visible = isCat;
    });
   
}

// 11.5 CREATE GIANT ANGRY CHICKEN

// SELECT GAME SPEED
let selectedSpeed = "normal";
// CHICKEN ATTACK SOUND TIMER
let lastAttackSoundTime = 0;

// CHICKEN PECK ATTACK VARIABLES
let chickenPeckActive = false;
let chickenPeckTimer = 0;
let chickenPeckCooldown = 0;
let chickenOriginalZ = 0;

// WOLF POUNCE ATTACK VARIABLES
let wolfPounceActive = false;
let wolfPounceTimer = 0;
let wolfPounceCooldown = 0;
let wolfPounceStartY = 0;
let wolfPounceStartZ = 0;

// LION ROAR ATTACK VARIABLES
let lionRoarActive = false;
let lionRoarTimer = 0;
let lionRoarCooldown = 0;
let originalMoveSpeed = 0;

// GORILLA GROUND SMASH VARIABLES
let gorillaSmashActive = false;
let gorillaSmashTimer = 0;
let gorillaSmashCooldown = 0;
let gorillaSmashPhase = 0;
let gorillaSlowTimer = 0;

// ENEMY DAMAGE EFFECT VARIABLES
let enemyDamageShake = 0;
let enemyDamageKnockback = 0;

const chicken = new THREE.Group();

const yellowMat = new THREE.MeshLambertMaterial({
    color: 0xffcc22
});

const orangeMat = new THREE.MeshLambertMaterial({
    color: 0xff7700
});

const redMat = new THREE.MeshLambertMaterial({
    color: 0xff2222
});

const eyeWhite = new THREE.MeshLambertMaterial({
    color: 0xffffff
});

// ADDITIONAL ENEMY MATERIALS

const wolfMaterial = new THREE.MeshLambertMaterial({
    color: 0x777b88
});

const lionMaterial = new THREE.MeshLambertMaterial({
    color: 0xd99a32
});

const gorillaMaterial = new THREE.MeshLambertMaterial({
    color: 0x38343a
});

const enemyDarkMaterial = new THREE.MeshLambertMaterial({
    color: 0x29232b
});

// Chicken body
const chickenBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 10, 8),
    yellowMat
);

chickenBody.position.y = 1.1;
chickenBody.scale.set(1, 1.1, 0.9);
chicken.add(chickenBody);

// Chicken head
const chickenHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 8),
    yellowMat
);

chickenHead.position.set(0, 2, 0.3);
chicken.add(chickenHead);

// Beak
const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.55, 5),
    orangeMat
);

beak.rotation.x = -Math.PI / 2;
beak.position.set(0, 1.95, 0.85);
chicken.add(beak);

// TRACK ENEMY FACE FEATURES
const chickenEyes = [];
const chickenPupils = [];

// CHICKEN EYEBROWS
const eyebrows = [];

for (const side of [-1, 1]) {

    const eyebrow = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.07, 0.08),
        orangeMat
    );

    eyebrow.position.set(side * 0.22, 2.32, 0.78);

    chicken.add(eyebrow);
    eyebrows.push(eyebrow);
}

// EYES
for (const side of [-1, 1]) {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 8, 6),
        eyeWhite
    );
       
    eye.position.set(side * 0.22, 2.1, 0.75);
    chicken.add(eye);
    chickenEyes.push(eye);

    const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 6),
        blackMaterial
    );

    pupil.position.set(side * 0.22, 2.1, 0.86);
    chicken.add(pupil);
    chickenPupils.push(pupil);
}

// RED COMB
const chickenCombParts = [];

for (let i = 0; i < 3; i++) {

    const comb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 7, 6),
        redMat
    );

    comb.position.set(
        (i - 1) * 0.2,
        2.55,
        0.3
    );

    chicken.add(comb);
    chickenCombParts.push(comb);
}

// Wings
const wings = [];

for (const side of [-1, 1]) {

    const wing = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 8, 6),
        yellowMat
    );

    wing.position.set(side * 0.8, 1.2, 0);
    wing.scale.set(1.3, 0.6, 0.7);

    chicken.add(wing);
    wings.push(wing);
}

// Legs
for (const side of [-1, 1]) {

    const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.55, 5),
        orangeMat
    );

    leg.position.set(side * 0.3, 0.3, 0);
    chicken.add(leg);
}

// Add chicken to world
chicken.position.set(-2.5, 0, -35);
// WOLF ENEMY MODEL
const wolfModel = new THREE.Group();
chicken.add(wolfModel);

// WOLF BODY
const wolfBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 16, 12),
    wolfMaterial
);
wolfBody.position.set(0, 1.1, 0);
wolfBody.scale.set(0.9, 1.2, 1);
wolfModel.add(wolfBody);

// WOLF HEAD
const wolfHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 16, 12),
    wolfMaterial
);
wolfHead.position.set(0, 2.2, 0.35);
wolfModel.add(wolfHead);

// WOLF MUZZLE
const wolfMuzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 10),
    enemyDarkMaterial
);
wolfMuzzle.position.set(0, 2.05, 0.85);
wolfMuzzle.scale.set(1, 0.7, 1);
wolfModel.add(wolfMuzzle);

// WOLF EARS
for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.65, 8),
        wolfMaterial
    );
    ear.position.set(side * 0.4, 2.85, 0.3);
    wolfModel.add(ear);
}

// WOLF EYES
const wolfEyeMaterial = new THREE.MeshLambertMaterial({
    color: 0xff2222
});

for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 8),
        wolfEyeMaterial
    );
    eye.position.set(side * 0.23, 2.3, 0.84);
    wolfModel.add(eye);
}

// WOLF TAIL
const wolfTail = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.9, 10),
    wolfMaterial
);
wolfTail.position.set(0, 1.45, -0.9);
wolfTail.rotation.x = -1.1;
wolfModel.add(wolfTail);

// WOLF LEGS
for (const side of [-1, 1]) {
    for (const frontBack of [-1, 1]) {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.17, 0.75, 10),
            wolfMaterial
        );
        leg.position.set(side * 0.42, 0.4, frontBack * 0.45);
        wolfModel.add(leg);
    }
}

// HIDE WOLF INITIALLY
wolfModel.visible = false;
// REAL 3D LION ENEMY MODEL
const lionModel = new THREE.Group();
chicken.add(lionModel);

// LION BODY
const lionBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 16, 12),
    lionMaterial
);
lionBody.position.set(0, 1.1, 0);
lionBody.scale.set(0.95, 1.2, 1);
lionModel.add(lionBody);

// LION MANE
const maneMaterial = new THREE.MeshLambertMaterial({
    color: 0x8b4513
});

const lionMane = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12),
    maneMaterial
);
lionMane.position.set(0, 2.1, 0.2);
lionMane.scale.set(1.2, 1.2, 0.8);
lionModel.add(lionMane);

// LION HEAD
const lionHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 16, 12),
    lionMaterial
);
lionHead.position.set(0, 2.2, 0.5);
lionModel.add(lionHead);

// LION ROAR MOUTH
const lionMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0x180500 })
);

lionMouth.position.set(0, -0.25, 0.48);
lionMouth.scale.y = 0.15;

lionHead.add(lionMouth);

// LION MUZZLE
const lionMuzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 10),
    new THREE.MeshLambertMaterial({ color: 0xffd9a0 })
);
lionMuzzle.position.set(0, 2.02, 0.95);
lionMuzzle.scale.set(1, 0.7, 0.8);
lionModel.add(lionMuzzle);

// LION NOSE
const lionNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    enemyDarkMaterial
);
lionNose.position.set(0, 2.12, 1.2);
lionModel.add(lionNose);

// LION EARS
for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 10, 8),
        lionMaterial
    );
    ear.position.set(side * 0.48, 2.65, 0.45);
    lionModel.add(ear);
}

// LION EYES
for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 8),
        eyeWhite
    );
    eye.position.set(side * 0.22, 2.3, 0.98);
    lionModel.add(eye);
}

// LION TAIL
const lionTail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.1, 1.1, 8),
    lionMaterial
);
lionTail.position.set(0, 1.25, -1);
lionTail.rotation.x = -1.1;
lionModel.add(lionTail);

const lionTailTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 8, 8),
    enemyDarkMaterial
);
lionTailTip.position.set(0, 0.85, -1.5);
lionModel.add(lionTailTip);

// LION LEGS
for (const side of [-1, 1]) {
    for (const frontBack of [-1, 1]) {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.2, 0.75, 10),
            lionMaterial
        );
        leg.position.set(side * 0.45, 0.4, frontBack * 0.45);
        lionModel.add(leg);
    }
}

// HIDE LION INITIALLY
lionModel.visible = false;
// REAL 3D GORILLA ENEMY MODEL
const gorillaModel = new THREE.Group();

// GORILLA SHOCKWAVE RING
const gorillaShockwave = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.7, 32),
    new THREE.MeshBasicMaterial({
        color: 0xffaa33,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
    })
);

gorillaShockwave.rotation.x = -Math.PI / 2;
gorillaShockwave.position.y = 0.08;
gorillaModel.add(gorillaShockwave);

chicken.add(gorillaModel);

// GORILLA BODY
const gorillaBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12),
    gorillaMaterial
);
gorillaBody.position.set(0, 1.1, 0);
gorillaBody.scale.set(1.2, 1.2, 0.9);
gorillaModel.add(gorillaBody);

// GORILLA HEAD
const gorillaHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 12),
    gorillaMaterial
);
gorillaHead.position.set(0, 2.15, 0.35);
gorillaModel.add(gorillaHead);

// GORILLA FACE
const gorillaFace = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 12, 10),
    enemyDarkMaterial
);
gorillaFace.position.set(0, 2.05, 0.85);
gorillaFace.scale.set(1.1, 0.8, 0.7);
gorillaModel.add(gorillaFace);

// GORILLA MUZZLE
const gorillaMuzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    gorillaMaterial
);
gorillaMuzzle.position.set(0, 1.95, 1.12);
gorillaModel.add(gorillaMuzzle);

// GORILLA EYES
for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 8),
        eyeWhite
    );
    eye.position.set(side * 0.23, 2.25, 0.85);
    gorillaModel.add(eye);
}
// GORILLA ARM REFERENCES
const gorillaArms = [];
// GORILLA ARMS
for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.32, 1.25, 10),
        gorillaMaterial
    );
    arm.position.set(side * 0.85, 0.95, 0.1);
    arm.rotation.z = side * -0.25;
    gorillaModel.add(arm);
    gorillaArms.push(arm);

    const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 8),
        enemyDarkMaterial
    );
    hand.position.set(side * 1.0, 0.3, 0.2);
    gorillaModel.add(hand);
}

// GORILLA LEGS
for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 0.8, 10),
        gorillaMaterial
    );
    leg.position.set(side * 0.4, 0.4, -0.1);
    gorillaModel.add(leg);
}

// HIDE GORILLA INITIALLY
gorillaModel.visible = false;
scene.add(chicken);

// SELECTED ENEMY CHARACTER
let activeEnemyCharacter = "chicken";

// SWITCH BETWEEN ENEMY CHARACTERS
function applyEnemyCharacter(character) {

    // UPDATE WARNING AND GAME OVER MESSAGES
const enemyNames = {
    chicken: "CHICKEN",
    wolf: "WOLF",
    lion: "LION",
    gorilla: "GORILLA"
};

const playerNames = {
    panda: "Panda 🐼",
    fox: "Fox 🦊",
    bunny: "Bunny 🐰",
    cat: "Cat 🐱"
};

const enemyName = enemyNames[character];
const playerName = playerNames[activePlayerCharacter];

document.getElementById("attackWarningText").textContent =
    enemyName + " ATTACK!";

document.getElementById("gameOverDescription").textContent =
    enemyName.charAt(0) + enemyName.slice(1).toLowerCase() +
    " caught your " + playerName + "!";

    // SHOW ONLY THE SELECTED ENEMY
    chickenBody.visible = character === "chicken";
    chickenHead.visible = character === "chicken";
    beak.visible = character === "chicken";

    eyebrows.forEach(part => {
        part.visible = character === "chicken";
    });

    chickenCombParts.forEach(part => {
        part.visible = character === "chicken";
    });

    chickenEyes.forEach(part => {
        part.visible = character === "chicken";
    });

    chickenPupils.forEach(part => {
        part.visible = character === "chicken";
    });

    wings.forEach(part => {
        part.visible = character === "chicken";
    });


    // SHOW SELECTED 3D ENEMY
    wolfModel.visible = character === "wolf";
    lionModel.visible = character === "lion";
    gorillaModel.visible = character === "gorilla";
}

// CHANGE CHICKEN EXPRESSION BASED ON SPEED
function updateChickenExpression() {

    if (selectedSpeed === "slow") {
        // RELAXED
        eyebrows[0].rotation.z = -0.25;
        eyebrows[1].rotation.z = 0.25;

    } else if (selectedSpeed === "normal") {
        // ALERT
        eyebrows[0].rotation.z = 0;
        eyebrows[1].rotation.z = 0;

    } else {
        // ANGRY
        eyebrows[0].rotation.z = 0.45;
        eyebrows[1].rotation.z = -0.45;
    }
}
// CHANGE CHICKEN BODY COLOR
if (selectedSpeed === "slow") {
    yellowMat.color.set(0xffdd55);

} else if (selectedSpeed === "normal") {
    yellowMat.color.set(0xffaa00);

} else {
    yellowMat.color.set(0xff6600);
}

// 12. GAME OVER AND EXTRA LIFE SYSTEM

let gameOver = false;
let lastChickenSoundTime = 0;

const gameOverScreen = document.getElementById("game-over");

function endGame() {

    if (gameOver) return;
    // PANDA HURT EYES
pandaLeftEye.scale.y = 0.2;
pandaRightEye.scale.y = 0.2;

setTimeout(() => {
    pandaLeftEye.scale.y = 1.2;
    pandaRightEye.scale.y = 1.2;
}, 700);
    // PANDA DAMAGE FLASH
pandaOriginalColors.forEach((item) => {
    item.material.color.set(0xff3333);
});

// PANDA SHAKE
const pandaDamageOriginalX = panda.position.x;

panda.position.x = pandaDamageOriginalX + 0.2;

setTimeout(() => {
    panda.position.x = pandaDamageOriginalX;
}, 120);

// RESTORE ORIGINAL PANDA COLORS
setTimeout(() => {
    pandaOriginalColors.forEach((item) => {
        item.material.color.copy(item.color);
    });
}, 500);
    // PANDA DAMAGE REACTION
panda.traverse((part) => {
    if (part.isMesh && part.material && part.material.color) {
        part.material.color.set(0xff3333);
    }
});

// SHAKE PANDA
const originalX = panda.position.x;

panda.position.x = originalX + 0.2;

setTimeout(() => {
    panda.position.x = originalX;
}, 120);

    // SAVE CHECKPOINT BEFORE LOSING LIFE
const checkpointZ = panda.position.z;

    pandaLives--;
    document.getElementById("lives").textContent =
    "❤️".repeat(pandaLives) + " LIVES: " + pandaLives;

    if (pandaLives > 0) {

        statusBox.textContent = "❤️ EXTRA LIFE! " + pandaLives + " LIFE LEFT!";
        // SHOW EXTRA LIFE POPUP

lifeMessage.textContent = "❤️ EXTRA LIFE! " + pandaLives + " LIFE LEFT!";

lifeMessage.style.display = "none";

void lifeMessage.offsetWidth;

lifeMessage.style.display = "block";

setTimeout(() => {
    lifeMessage.style.display = "none";
}, 1800);

        // Reset Panda and Chicken positions
        panda.position.set(0, 0, checkpointZ);
        panda.rotation.set(0, 0, 0);

        chicken.position.set(-2.5, checkpointZ, -6);

        // Stop jumping
        isJumping = false;
        verticalSpeed = 0;
       

    } else {

        pandaLives = 0;
        gameOver = true;
        stopBackgroundMusic();
        playGameOverSound();
        document.getElementById("finalScore").textContent = score;
        document.getElementById("finalDiamonds").textContent = diamondsCollected;
        document.getElementById("finalCoins").textContent = coinsCollected;
        document.getElementById("finalDistance").textContent =
    Math.max(0, Math.floor(worldDistance)) + " m";
    document.getElementById("finalLivesUsed").textContent =
    2 - pandaLives;

        let rating = "C";

if (score >= 1000) {
    rating = "S";
} else if (score >= 700) {
    rating = "A";
} else if (score >= 400) {
    rating = "B";
}

document.getElementById("performanceRating").textContent = rating;
        gameOverScreen.style.display = "block";

        statusBox.textContent = "🐔 CHICKEN CAUGHT YOU! GAME OVER!";
    }
    // RESET OBSTACLES
resetObstacles();
}


// 13. REUSABLE GAME RESET SYSTEM

function resetGameState() {

    // RESET SHIELD
    shieldActive = false;
    shieldTimer = 0;
    shieldPower.visible = true;

    // RESET PANDA
    panda.position.set(0, 0, 2);
    panda.rotation.set(0, 0, 0);
    // RESET WORLD DISTANCE
worldDistance = 0;

    // RESET CHICKEN
    chicken.position.set(-2.5, 0, -4);

    // RESET SCORE
    score = 0;
    diamondsCollected = 0;
    coinsCollected = 0;
    // RESET DIAMOND COMBO
diamondCombo = 0;
clearTimeout(comboResetTimer);
comboBonus = 0;
comboCounter.textContent = "🔥 COMBO: 0";

diamondCounter.textContent = "💎 Diamonds: 0";
    scoreBox.textContent = "🪙 SCORE: 0";
    // RESET DIAMONDS
for (const diamond of diamonds) {
    diamond.visible = true;
}
// REMOVE OLD DIAMOND SPARKLES
for (const sparkle of diamondSparkles) {
    scene.remove(sparkle);
    sparkle.geometry.dispose();
    sparkle.material.dispose();
}

diamondSparkles.length = 0;
    statusBox.textContent = "🐼 DISTANCE: 0 m";

    // REMOVE OLD COINS
    for (const coin of coins) {
        scene.remove(coin);
    }
    coins.length = 0;

    // GENERATE NEW COINS
    generateRandomCoins();

    // REMOVE OLD OBSTACLES
    for (const obstacle of obstacles) {
        scene.remove(obstacle.group);
    }
    obstacles.length = 0;

    // GENERATE NEW OBSTACLES
    generateRandomObstacles();

    // RESET MOVEMENT
    isJumping = false;
    verticalSpeed = 0;

    // RESET GAME OVER
    gameOver = false;

    // RESET KEYS
    for (const key in keys) {
        keys[key] = false;
    }

    // HIDE GAME OVER SCREEN
    gameOverScreen.style.display = "none";
}

// RESTART BUTTON
document.getElementById("restartButton").addEventListener("click", () => {

    resetGameState();

    pandaLives = 2;
    document.getElementById("lives").textContent = "❤️❤️ LIVES: 2";

    gameStarted = true;
    // HIDE GAME OVER AND PAUSE SCREENS
gameOverScreen.style.display = "none";
document.getElementById("pause-overlay").style.display = "none";
 
});

// STEP 5: ROAD OBSTACLES

const obstacles = [];
// ENDLESS WORLD SYSTEM
let worldDistance = 0;
const WORLD_LENGTH = 3000;

function createObstacle(type, x, z) {
    const obstacle = new THREE.Group();

    if (type === "log") {
        const log = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.4, 2.2, 8),
            new THREE.MeshStandardMaterial({ color: 0x8b4513 })
        );

        log.rotation.z = Math.PI / 2;
        log.position.y = 0.4;
        obstacle.add(log);
    }

    else if (type === "rock") {
        const rock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.85, 0),
            new THREE.MeshStandardMaterial({ color: 0x777777 })
        );

        rock.position.y = 0.65;
        obstacle.add(rock);
    }

    else if (type === "box") {
        const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 1.3, 1.3),
            new THREE.MeshStandardMaterial({ color: 0xffa500 })
        );

        box.position.y = 0.65;
        obstacle.add(box);
    }

    obstacle.position.set(x, 0, z);
    scene.add(obstacle);

    obstacles.push({
        group: obstacle,
        x: x,
        z: z,
        width: type === "log" ? 1.5 : 0.9
    });
}

// RANDOM OBSTACLE GENERATION

function generateRandomObstacles() {

    const types = ["log", "rock", "box"];

    for (let z = 18; z < 3000; z += 25) {

        const randomType =
            types[Math.floor(Math.random() * types.length)];

        const randomX = [-2, 0, 2][
            Math.floor(Math.random() * 3)
        ];

        createObstacle(randomType, randomX, z);
    }
}

generateRandomObstacles();

// RESET OBSTACLES AFTER LOSING A LIFE
function resetObstacles() {
    for (const obstacle of obstacles) {
        const randomX = [-2, 0, 2][
            Math.floor(Math.random() * 3)
        ];

        const randomZ = 25 + Math.random() * 2800;

        obstacle.x = randomX;
        obstacle.z = randomZ;
        obstacle.group.position.set(randomX, 0, randomZ);
    }
}

// ENDLESS OBSTACLE RECYCLING
function recycleObstacles() {

    for (const obstacle of obstacles) {

        if (obstacle.z < panda.position.z - 10) {

            const randomX = [-2, 0, 2][
                Math.floor(Math.random() * 3)
            ];

            const newZ =
                panda.position.z + 80 + Math.random() * 100;

            obstacle.x = randomX;
            obstacle.z = newZ;

            obstacle.group.position.set(
                randomX,
                0,
                newZ
            );
        }
    }
}



// STEP 7: COINS AND SCORING

const coins = [];
// COIN RECYCLING SETTINGS
const COIN_RECYCLE_DISTANCE = 80;
let score = 0;
let speedBoostActive = false;
let speedBoostTimer = 0;

let shieldActive = false;
let shieldTimer = 0;
let shieldNoticeTimer = 0;


function createCoin(x, z) {

    const coin = new THREE.Mesh(
        new THREE.TorusGeometry(0.4, 0.13, 6, 12),
        new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.6,
            roughness: 0.3
        })
    );

    coin.position.set(x, 1.2, z);
    scene.add(coin);

    coins.push(coin);
}

// ENDLESS COIN RECYCLING
function recycleCoins() {

    for (const coin of coins) {

        if (coin.position.z < panda.position.z - 10) {

            coin.position.x = [-2, 0, 2][
                Math.floor(Math.random() * 3)
            ];

            coin.position.z =
                panda.position.z +
                COIN_RECYCLE_DISTANCE +
                Math.random() * 100;

            coin.visible = true;
        }
    }
}


// RANDOM COIN GENERATION

function generateRandomCoins() {

    for (let z = 12; z < 3000; z += 20) {

        const randomX = [-2, 0, 2][
            Math.floor(Math.random() * 3)
        ];

        createCoin(randomX, z);
    }
}

generateRandomCoins();
// SPEED BOOST POWER-UP
const speedBoost = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.65),
    new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x007777
    })
);

speedBoost.position.set(0, 1.2, 120);
scene.add(speedBoost);
// SHIELD POWER-UP
const shieldPower = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.7, 1),
    new THREE.MeshStandardMaterial({
        color: 0x00ff66,
        emissive: 0x006622,
        wireframe: true
    })
);

shieldPower.position.set(2, 1.2, 150);
scene.add(shieldPower);


// 12. PANDA MOVEMENT SYSTEM

const keys = {};

let isJumping = false;
let verticalSpeed = 0;
// BUNNY SUPER JUMP MULTIPLIER
let bunnyJumpMultiplier = 1;

const moveSpeed = 7;
const jumpPower = 9;
const gravity = 22;

const statusBox = document.getElementById("status");
const scoreBox = document.getElementById("score");
const levelBox = document.getElementById("level");

let selectedEnvironment = "forest";

function applyEnvironment(environment) {

    selectedEnvironment = environment;

    const themes = {
        forest: {
            sky: 0x87ceeb,
            ground: 0x55bb55,
            trunk: 0x80502a,
            leaves: 0x168c45,
            title: "🌳 GREEN FOREST",
            labelColor: "#286b38",
            ground: 0x55bb55,
road: 0x444455,
        },

        desert: {
            sky: 0xffbd80,
            ground: 0xd9b46c,
            trunk: 0x9b6b3e,
            leaves: 0x999044,
            title: "🏜️ HOT DESERT",
            labelColor: "#bd641d",
            ground: 0xd9b46c,
road: 0x967044,
        },

        snow: {
            sky: 0xc9e7ff,
            ground: 0xeaf6ff,
            trunk: 0x654321,
            leaves: 0xffffff,
            title: "❄️ SNOW WORLD",
            labelColor: "#287da8",
            ground: 0xeaf6ff,
road: 0x8fa8bd,
        },

        volcano: {
            sky: 0x3a1720,
            ground: 0x4b3430,
            trunk: 0x332222,
            leaves: 0xff4b1f,
            title: "🌋 VOLCANO WORLD",
            labelColor: "#8b2020",
            ground: 0x4b3430,
road: 0x211b22,
        }
    };

    const theme = themes[environment];

    // SHOW ONLY SELECTED WORLD SCENERY

    forestScenery.visible = environment === "forest";
    desertScenery.visible = environment === "desert";
    snowScenery.visible = environment === "snow";
    volcanoScenery.visible = environment === "volcano";
    // SNOWFALL VISIBILITY
snowParticles.visible = environment === "snow";
// SANDSTORM VISIBILITY
sandParticles.visible = environment === "desert";
// FALLING LEAVES VISIBILITY
fallingLeaves.visible = environment === "forest";
// LAVA SPARKS VISIBILITY
lavaSparks.visible = environment === "volcano";
    // CLOUD VISIBILITY
for (const cloud of cloudGroups) {
    cloud.visible = environment !== "volcano";
}

    // Original trees should appear only in forest
    for (const tree of treeGroups) {
        tree.visible = environment === "forest";
    }


    scene.background.setHex(theme.sky);
    // WORLD-SPECIFIC LIGHTING
if (environment === "forest") {
    ambientLight.color.setHex(0xffffff);
    ambientLight.intensity = 2;
    sunlight.color.setHex(0xfff4d6);
    sunlight.intensity = 1.5;
}

else if (environment === "desert") {
    ambientLight.color.setHex(0xffd09a);
    ambientLight.intensity = 1.8;
    sunlight.color.setHex(0xffa43a);
    sunlight.intensity = 2;
}

else if (environment === "snow") {
    ambientLight.color.setHex(0xcce8ff);
    ambientLight.intensity = 2.2;
    sunlight.color.setHex(0xffffff);
    sunlight.intensity = 1.2;
}

else if (environment === "volcano") {
    ambientLight.color.setHex(0xff7770);
    ambientLight.intensity = 1.1;
    sunlight.color.setHex(0xff3b1f);
    sunlight.intensity = 1.8;
}
    scene.fog.color.setHex(theme.sky);
    // WORLD-SPECIFIC FOG FOR LONG DISTANCE

if (environment === "forest") {
    scene.fog.near = 100;
    scene.fog.far = 500;
}
else if (environment === "desert") {
    scene.fog.near = 120;
    scene.fog.far = 600;
}
else if (environment === "snow") {
    scene.fog.near = 100;
    scene.fog.far = 500;
}
else if (environment === "volcano") {
    scene.fog.near = 80;
    scene.fog.far = 400;
}
    ground.material.color.setHex(theme.ground);
    road.material.color.setHex(theme.road);

    for (const tree of treeGroups) {
        tree.children[0].material.color.setHex(theme.trunk);
        tree.children[1].material.color.setHex(theme.leaves);
    }

    levelBox.textContent = theme.title;
    levelBox.style.background = theme.labelColor;
}

function updateLevel() {
    levelBox.textContent = {
        forest: "🌳 GREEN FOREST",
        desert: "🏜️ HOT DESERT",
        snow: "❄️ SNOW WORLD",
        volcano: "🌋 VOLCANO WORLD"
    }[selectedEnvironment];
}


// ENVIRONMENT SELECTION
let gameStarted = false;
let gamePaused = false;
let pandaLives = 2;

document.querySelectorAll(".environment-btn").forEach(button => {
    button.addEventListener("click", () => {
        const environment = button.dataset.environment;
        resetGameState();

        // Apply selected world
        applyEnvironment(environment);

        // Show game ready screen
        document.getElementById("environment-menu").style.display = "none";
        document.getElementById("speed-menu").style.display = "flex";
        document.getElementById("start-overlay").style.display = "none";

        // Keep game paused
        gameStarted = false;

        // Reset displayed stats
        statusBox.textContent = "🐼 DISTANCE: 0 m";
        scoreBox.textContent = "🪙 SCORE: 0";
    });
});
// START GAME BUTTON WITH COUNTDOWN

document.getElementById("startGameButton")
    .addEventListener("click", async () => {

        document.getElementById("start-overlay").style.display = "none";
        // RESTORE FULL GAME CANVAS
renderer.domElement.style.position = "";
renderer.domElement.style.top = "";
renderer.domElement.style.left = "";
renderer.domElement.style.zIndex = "";
renderer.domElement.style.pointerEvents = "";
renderer.domElement.style.clipPath = "";

        const countdownScreen = document.getElementById("countdown-screen");
        const countdownText = document.getElementById("countdown-text");

        countdownScreen.style.display = "flex";

        gameStarted = false;

        for (let i = 3; i >= 1; i--) {

            countdownText.textContent = i;

            // Restart animation
            countdownText.style.animation = "none";
            void countdownText.offsetWidth;
            countdownText.style.animation = "countdownPop 0.8s ease";

            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        countdownText.textContent = "GO!";

        await new Promise(resolve => setTimeout(resolve, 700));

        countdownScreen.style.display = "none";
        // SHOW GAME HEADER AND MOVEMENT CONTROLS
document.getElementById("game-header").style.display = "block";
document.getElementById("mobile-controls").style.display = "flex";

        gameStarted = true;

        musicPlaying = false;
        await startBackgroundMusic();

    });
// PAUSE GAME BUTTON
document.getElementById("pauseButton")
    .addEventListener("click", () => {

        if (!gameStarted || gameOver) return;

        gamePaused = true;

        document.getElementById("pause-overlay").style.display = "flex";
    });

// RESUME GAME BUTTON
document.getElementById("resumeButton")
    .addEventListener("click", () => {

        gamePaused = false;

        document.getElementById("pause-overlay").style.display = "none";
    });


// CHANGE WORLD BUTTON
document.getElementById("changeWorldButton")
   .addEventListener("click", () => {

    gameStarted = false;
    gamePaused = false;

    pandaLives = 2;

    for (const key in keys) {
        keys[key] = false;
    }

    document.getElementById("pause-overlay").style.display = "none";
    document.getElementById("start-overlay").style.display = "none";
    document.getElementById("game-header").style.display = "none";
    document.getElementById("mobile-controls").style.display = "none";
    document.getElementById("environment-menu").style.display = "flex";

    statusBox.textContent = "🌍 SELECT YOUR WORLD";

});

// Keyboard controls
window.addEventListener("keydown", (event) => {

    keys[event.code] = true;

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft",
         "ArrowRight", "Space"].includes(event.code)
    ) {
        event.preventDefault();
    }

    // Jump
    if (event.code === "Space" && !isJumping) {
        isJumping = true;
        playJumpSound();

function playChickenSound() {

    const audioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "square";

    oscillator.frequency.setValueAtTime(
        600,
        audioContext.currentTime
    );

    oscillator.frequency.setValueAtTime(
        400,
        audioContext.currentTime + 0.12
    );

    oscillator.frequency.setValueAtTime(
        550,
        audioContext.currentTime + 0.24
    );

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.4
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.4);
}

               verticalSpeed = jumpPower * bunnyJumpMultiplier;
    }

    // CHARACTER SPECIAL ABILITY - E KEY
    if (event.code === "KeyE" && !characterAbilityActive) {
        activateCharacterAbility();
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
});
// ON-SCREEN MOVEMENT CONTROLS
document.querySelectorAll(".move-btn").forEach(button => {

    const key = button.dataset.key;

    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        keys[key] = true;

        if (key === "Space" && !isJumping && gameStarted) {
            isJumping = true;
            verticalSpeed = jumpPower;
        }
    });

    function releaseButton() {
        keys[key] = false;
    }

    button.addEventListener("pointerup", releaseButton);
    button.addEventListener("pointerleave", releaseButton);
    button.addEventListener("pointercancel", releaseButton);
});

// DIAMOND CREATION SYSTEM
// DIAMOND SPARKLE EFFECT

function createDiamondSparkles(position) {

    for (let i = 0; i < 8; i++) {

        const sparkle = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 6, 6),
           new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 1
})
        );

        sparkle.position.copy(position);

        sparkle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 5,
            Math.random() * 4,
            (Math.random() - 0.5) * 5
        );

        sparkle.userData.life = 0.5;

        scene.add(sparkle);

        diamondSparkles.push(sparkle);
    }
}
// POWER-UP GLOW PARTICLES

function createPowerUpParticles(color) {

    for (let i = 0; i < 12; i++) {

        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 6, 6),
            new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 1
            })
        );

        particle.position.copy(panda.position);

        particle.position.x += (Math.random() - 0.5) * 1.5;
        particle.position.y += Math.random() * 2;
        particle.position.z += (Math.random() - 0.5) * 1.5;

        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            Math.random() * 3,
            (Math.random() - 0.5) * 2
        );

        particle.userData.life = 0.8;

        scene.add(particle);
        powerUpParticles.push(particle);
    }
}

function createDiamond(x, y, z) {

    const geometry = new THREE.OctahedronGeometry(0.65, 0);

    const material = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x0088ff,
        emissiveIntensity: 0.8,
        metalness: 0.5,
        roughness: 0.2
    });

    const diamond = new THREE.Mesh(geometry, material);

    diamond.position.set(x, y, z);

    scene.add(diamond);

    diamonds.push(diamond);
}

// ENDLESS DIAMOND RECYCLING
function recycleDiamonds() {

    for (const diamond of diamonds) {

        if (diamond.position.z < panda.position.z - 10) {

            diamond.position.x = [-2, 0, 2][
                Math.floor(Math.random() * 3)
            ];

            diamond.position.y = 1.5;

            diamond.position.z =
                panda.position.z +
                DIAMOND_RECYCLE_DISTANCE +
                Math.random() * 120;

            diamond.visible = true;
        }
    }
}


// CREATE DIAMONDS THROUGHOUT THE ROAD

for (let z = 35; z < 3000; z += 35) {

    const randomX = [-2, 0, 2][
        Math.floor(Math.random() * 3)
    ];

    createDiamond(randomX, 1.5, z);
}

// CHARACTER SPECIAL ABILITY VARIABLES
let characterAbilityActive = false;
let characterAbilityCooldown = 0;
let characterAbilityTimer = 0;

const CHARACTER_ABILITY_DURATION = 5;



// CAT QUICK DODGE VARIABLES
let catDodgeActive = false;
let catDodgeTimer = 0;
let catDodgeStartX = 0;
let catDodgeDirection = 1;

// CHARACTER SELECTION VARIABLES
let selectedPlayer = "panda";
let selectedEnemy = "chicken";

// 13. ANIMATE THE GAME

const clock = new THREE.Clock();

const cameraTarget = new THREE.Vector3();
// CRAZYVERSE CHARACTER PREVIEW MODE
let characterPreviewMode = false;


function animate() {

    requestAnimationFrame(animate);
    // DIAMOND ROTATION ANIMATION

   // DIAMOND ROTATION ANIMATION

diamonds.forEach((diamond, index) => {

    if (!diamond.visible) return;

    diamond.rotation.y += 0.15;
    diamond.rotation.x += 0.025;

    diamond.position.y =
        1.5 + Math.sin(Date.now() * 0.003 + index) * 0.25;

});

    const delta = Math.min(clock.getDelta(), 0.05);
    // CHARACTER ABILITY COUNTDOWN
if (characterAbilityActive) {

    characterAbilityTimer -= delta;


    if (characterAbilityTimer <= 0) {

        characterAbilityActive = false;
        characterAbilityTimer = 0;

        // RESET BUNNY SUPER JUMP
        bunnyJumpMultiplier = 1;
      
    }
}
// COOLDOWN DISPLAY
if (characterAbilityCooldown > 0) {
    characterAbilityCooldown -= delta;

    if (characterAbilityCooldown < 0) {
        characterAbilityCooldown = 0;
    }
    
}
// CAT QUICK DODGE MOVEMENT
if (catDodgeActive) {

    catDodgeTimer -= delta;

    const dodgeProgress = 1 - (catDodgeTimer / 0.25);

    panda.position.x = THREE.MathUtils.clamp(
        catDodgeStartX + catDodgeDirection * 2 * dodgeProgress,
        -3.5,
        3.5
    );

    if (catDodgeTimer <= 0) {
        catDodgeActive = false;
        catDodgeTimer = 0;
    }
}
    // PAUSE GAME CHECK
if (gamePaused) {
    renderer.render(scene, camera);
    return;
}
// SNOWFALL ANIMATION
if (selectedEnvironment === "snow") {
    snowParticles.children.forEach(snow => {
        snow.position.y -= 3 * delta;
        snow.position.x += Math.sin(snow.position.z) * 0.3 * delta;

        if (snow.position.y < 0) {
            snow.position.y = 12;
            snow.position.x = Math.random() * 24 - 12;
            snow.position.z = Math.random() * 80 - 40;
        }
    });
}
// FOREST FALLING LEAVES ANIMATION
if (selectedEnvironment === "forest") {
    fallingLeaves.children.forEach(leaf => {
        leaf.position.y -= 1.5 * delta;
        leaf.position.x += Math.sin(leaf.position.y * 2) * delta;
        leaf.rotation.y += 2 * delta;
        leaf.rotation.z += delta;

        if (leaf.position.y < 0) {
            leaf.position.y = 10;
            leaf.position.x = Math.random() * 24 - 12;
            leaf.position.z = Math.random() * 80 - 40;
        }
    });
}
// DESERT SANDSTORM ANIMATION
if (selectedEnvironment === "desert") {
    sandParticles.children.forEach(sand => {
        sand.position.x += 5 * delta;
        sand.position.z += 1.5 * delta;

        if (sand.position.x > 13) {
            sand.position.x = -13;
            sand.position.y = Math.random() * 5 + 1;
            sand.position.z = Math.random() * 80 - 40;
        }
    });
}
    if (!gameStarted) {
    renderer.render(scene, camera);
    return;
}
// VOLCANO LAVA GLOW ANIMATION
if (selectedEnvironment === "volcano") {
    const glow = 0.7 + Math.sin(Date.now() * 0.004) * 0.3;

    lavaPools.forEach(pool => {
        pool.material.opacity = glow;
        pool.scale.set(glow, 1, glow);
    });
}
// FLYING LAVA SPARKS ANIMATION
if (selectedEnvironment === "volcano") {
    lavaSparks.children.forEach(spark => {
        spark.position.y += 2 * delta;
        spark.position.x += Math.sin(spark.position.y * 2) * 0.5 * delta;

        if (spark.position.y > 7) {
            spark.position.y = 0;
            spark.position.x = Math.random() * 24 - 12;
            spark.position.z = Math.random() * 80 - 40;
        }
    });
}
    // STOP GAME WHEN PANDA IS CAUGHT
    // SPEED BOOST
// SPEED BOOST

let currentSpeed = 8;

if (speedBoostActive) {

    speedBoostTimer -= delta;

    currentSpeed = 14;

    if (speedBoostTimer <= 0) {

        speedBoostActive = false;
        currentSpeed = 8;

        statusBox.textContent = "🐼 SPEED BOOST EXPIRED!";
    }
}
// SHIELD TIMER
if (shieldActive) {
    shieldTimer -= delta;

    if (shieldTimer <= 0) {
        shieldActive = false;
        shieldTimer = 0;

        statusBox.textContent = "⏰ SHIELD EXPIRED!";
        shieldNoticeTimer = 2.5;
    }
}
// SHIELD HUD COUNTDOWN

// SHIELD HUD COUNTDOWN

if (shieldActive && shieldTimer > 0) {
    shieldHUD.style.display = "block";

    shieldTime.textContent = Math.ceil(shieldTimer);

    shieldBar.style.width =
        (shieldTimer / 8 * 100) + "%";

} else {
    shieldHUD.style.display = "none";
    shieldBar.style.width = "0%";
}

// SPEED BOOST HUD COUNTDOWN

if (speedBoostActive && speedBoostTimer > 0) {
    speedHUD.style.display = "block";

    speedTime.textContent = Math.ceil(speedBoostTimer);

    speedBar.style.width =
        (speedBoostTimer / 8 * 100) + "%";

} else {
    speedHUD.style.display = "none";
    speedBar.style.width = "0%";
}
// COLLECT SPEED BOOST
if (
    speedBoost.visible &&
    panda.position.distanceTo(speedBoost.position) < 1.5
) {
    speedBoost.visible = false;

   speedBoostActive = true;
speedBoostTimer = 8;

playSpeedSound();
// CREATE YELLOW SPEED PARTICLES
createPowerUpParticles(0xffff00);

statusBox.textContent = "⚡ SPEED BOOST ACTIVATED!";
shieldNoticeTimer = 2.5;

// SHOW SPEED BOOST POPUP

speedMessage.textContent = "⚡ SPEED BOOST ACTIVATED!";

speedMessage.style.display = "none";

void speedMessage.offsetWidth;

speedMessage.style.display = "block";

setTimeout(() => {
    speedMessage.style.display = "none";
}, 1800);
}

if (gameOver) {
    renderer.render(scene, camera);
    return;
}

// CHICKEN CHASES PANDA

// CHICKEN SPEED INCREASES WITH DISTANCE
const distanceTravelled = Math.max(0, panda.position.z - 2);
// UPDATE ENDLESS WORLD DISTANCE
worldDistance = panda.position.z - 2;

// PLAYER SELECTED CHICKEN SPEED
const chickenSpeed =
    selectedSpeed === "slow" ? 2.5 :
    selectedSpeed === "normal" ? 3.5 :
    5.5;

// DIFFICULTY BASED ON SELECTED SPEED
let difficultyLevel =
    selectedSpeed === "slow" ? "EASY" :
    selectedSpeed === "normal" ? "MEDIUM" :
    "HARD";

// UPDATE DIFFICULTY DISPLAY
document.getElementById("difficulty").textContent =
    "⚡ DIFFICULTY: " + difficultyLevel;

// CHICKEN CHASE AI
// CHICKEN CHASING - BALANCED SPEED

const targetChickenZ = panda.position.z;

const gap = targetChickenZ - chicken.position.z;

// Chicken should chase slowly
if (gap > 0) {

    const balancedChickenSpeed = chickenSpeed * 1.5;

    chicken.position.z += Math.min(
        balancedChickenSpeed * delta,
        gap
    );
}
// CHICKEN CHASING SOUND

const chickenDistance = panda.position.distanceTo(
    chicken.position
);

// CHICKEN ATTACK DETECTION
if (chickenDistance < 15 && !gameOver && gameStarted) {

    // SHOW ATTACK WARNING
    pandaFearReaction();
    document.getElementById("attackWarning").style.display = "block";
    shakeGameScreen();

    // PLAY ATTACK SOUND EVERY 2 SECONDS
    if (Date.now() - lastAttackSoundTime > 2000) {
        playChickenAttackSound();
        lastAttackSoundTime = Date.now();
        // TRIGGER CHICKEN PECK ATTACK
if (chickenDistance < 8 && chickenPeckCooldown <= 0) {
    activateChickenPeck();
    chickenPeckCooldown = 3;
}


    }

    // CHICKEN ATTACK ANIMATION
    wings[0].scale.set(1.8, 0.8, 0.7);
    wings[1].scale.set(1.8, 0.8, 0.7);

    chicken.rotation.x = -0.2;
    beak.scale.set(1.3, 1.5, 1.3);

} else {

    document.getElementById("attackWarning").style.display = "none";
    document.getElementById("attackWarning").style.background = "lime";

    wings[0].scale.set(1.3, 0.6, 0.7);
    wings[1].scale.set(1.3, 0.6, 0.7);

    chicken.rotation.x = 0;
    beak.scale.set(1, 1, 1);
}

// CHICKEN PECK COOLDOWN
if (chickenPeckCooldown > 0) {
    chickenPeckCooldown -= delta;

    if (chickenPeckCooldown < 0) {
        chickenPeckCooldown = 0;
    }
}

// WOLF POUNCE COOLDOWN
if (wolfPounceCooldown > 0) {
    wolfPounceCooldown -= delta;

    if (wolfPounceCooldown < 0) {
        wolfPounceCooldown = 0;
    }
}

// LION ROAR COOLDOWN
if (lionRoarCooldown > 0) {

    lionRoarCooldown -= delta;

    if (lionRoarCooldown < 0) {
        lionRoarCooldown = 0;
    }
}

// GORILLA SMASH COOLDOWN
if (gorillaSmashCooldown > 0) {

    gorillaSmashCooldown -= delta;

    if (gorillaSmashCooldown < 0) {
        gorillaSmashCooldown = 0;
    }
}
// CHICKEN PECK ANIMATION
if (chickenPeckActive) {

    chickenPeckTimer -= delta;

    const peckProgress = 1 - (chickenPeckTimer / 0.6);

    chicken.rotation.x = -0.2 - Math.sin(peckProgress * Math.PI) * 0.8;
    chickenHead.rotation.x = -Math.sin(peckProgress * Math.PI) * 0.5;

    if (chickenPeckTimer <= 0) {
        chickenPeckActive = false;
        chickenPeckTimer = 0;
        chicken.rotation.x = 0;
        chickenHead.rotation.x = 0;
    }
}

// WOLF AGGRESSIVE CHASE ANIMATION
if (selectedEnemy === "wolf" && wolfModel.visible) {

    if (gameStarted && !gameOver) {
        // TRIGGER WOLF POUNCE
if (chickenDistance < 8 && wolfPounceCooldown <= 0) {
    activateWolfPounce();
    wolfPounceCooldown = 4;
}

// WOLF POUNCE ANIMATION
if (wolfPounceActive) {

    wolfPounceTimer -= delta;

    const pounceProgress = 1 - wolfPounceTimer;

    wolfModel.position.y =
        wolfPounceStartY +
        Math.sin(pounceProgress * Math.PI) * 1.8;

    wolfModel.rotation.x = -0.35;

    if (wolfPounceTimer <= 0) {

        wolfPounceActive = false;
        wolfPounceTimer = 0;

        wolfModel.position.y = wolfPounceStartY;
        wolfModel.rotation.x = 0.08;
    }
}

        const wolfRun = Math.sin(
            performance.now() * 0.025
        );

        // Body movement
        wolfModel.rotation.x = 0.08;

        // Head movement
        wolfHead.rotation.x = wolfRun * 0.12;

        // Tail movement
        wolfTail.rotation.x = -1.1 + wolfRun * 0.2;

    } else {
        wolfModel.rotation.x = 0;
        wolfHead.rotation.x = 0;
    }
}

// LION ROAR TRIGGER
if (selectedEnemy === "lion" && lionModel.visible) {

    if (gameStarted && !gameOver) {

        if (chickenDistance < 8 && lionRoarCooldown <= 0) {

            activateLionRoar();
            lionRoarCooldown = 5;
        }
    }
}

// LION POWERFUL CHASE ANIMATION
if (selectedEnemy === "lion" && lionModel.visible) {

    if (gameStarted && !gameOver) {

        const lionRun = Math.sin(
            performance.now() * 0.018
        );

        // Powerful body movement
        lionModel.position.y = Math.abs(lionRun) * 0.12;
        lionModel.rotation.x = 0.1;

        // Head movement
        lionHead.rotation.x = lionRun * 0.1;

        // LION ROAR ANIMATION
if (lionRoarActive) {

    lionHead.rotation.x = -0.35;

    lionMouth.scale.y = 1.5;

} else {

    lionMouth.scale.y = 0.15;
}

        // Mane movement
        lionMane.rotation.y = lionRun * 0.08;

        // Tail movement
        lionTail.rotation.x = -1.1 + lionRun * 0.15;

    } else {
        lionModel.position.y = 0;
        lionModel.rotation.x = 0;
        lionHead.rotation.x = 0;
        lionMane.rotation.y = 0;
    }
}

// GORILLA HEAVY STOMPING ANIMATION
if (selectedEnemy === "gorilla" && gorillaModel.visible) {

    if (gameStarted && !gameOver) {
        // TRIGGER GORILLA GROUND SMASH
if (chickenDistance < 8 && gorillaSmashCooldown <= 0) {

    activateGorillaSmash();
    gorillaSmashCooldown = 5;
}

        const gorillaRun = Math.sin(
            performance.now() * 0.015
        );

        // Heavy body bouncing
        gorillaModel.position.y = Math.abs(gorillaRun) * 0.18;

        // Body rocking
        gorillaModel.rotation.x = 0.08;

        // NORMAL ARM SWING
gorillaArms.forEach(arm => {
    arm.rotation.x = gorillaRun * 0.25;
});

// GORILLA GROUND SMASH ANIMATION
if (gorillaSmashActive) {

    gorillaSmashTimer -= delta;
    // SHOCKWAVE EXPANSION
const waveProgress = Math.min(
    (1.2 - gorillaSmashTimer - 0.4) / 0.6,
    1
);

if (waveProgress > 0) {

    gorillaShockwave.scale.setScalar(
        1 + waveProgress * 5
    );

    gorillaShockwave.material.opacity =
        (1 - waveProgress) * 0.8;

} else {

    gorillaShockwave.scale.setScalar(1);
    gorillaShockwave.material.opacity = 0;
}

    const elapsed = 1.2 - gorillaSmashTimer;

    if (elapsed < 0.4) {
        // RAISE BOTH ARMS
        gorillaArms.forEach(arm => {
            arm.rotation.x = -elapsed * 3;
        });
    }
    else if (elapsed < 0.65) {
        // SMASH DOWN
        // APPLY PANDA SLOW EFFECT ONCE
if (gorillaSmashPhase === 0) {
    gorillaSlowTimer = 2;
    gorillaSmashPhase = 1;
}
        gorillaArms.forEach(arm => {
            arm.rotation.x = 1.2;
        });
    }
    else {
        // RETURN TO NORMAL
        gorillaArms.forEach(arm => {
            arm.rotation.x = 0;
        });
    }

    if (gorillaSmashTimer <= 0) {
        gorillaSmashActive = false;
        gorillaSmashTimer = 0;
    }
}

    } else {
        gorillaModel.position.y = 0;
        gorillaModel.rotation.x = 0;
    }
}

// CHICKEN TOUCHES PANDA
if (chickenDistance < 1.2 && !gameOver && gameStarted) {
    endGame();
}

if (
    !gameOver &&
    chickenDistance < 8 &&
    Date.now() - lastChickenSoundTime > 2500
) {
    playChickenSound();

    lastChickenSoundTime = Date.now();
}

// SMART CHICKEN AI

const chickenFollowSpeed = 1.5;

// UPDATE ENDLESS OBSTACLES
if (!gameOver && gameStarted) {
    recycleObstacles();
}
// UPDATE ENDLESS TREES
if (!gameOver && gameStarted) {
    recycleTrees();
}

// UPDATE ENDLESS WORLD SCENERY
if (!gameOver && gameStarted) {
    recycleWorldScenery();
}

// Find obstacles near the chicken
let chickenTargetX = panda.position.x;

for (const obstacle of obstacles) {

    const obstacleDistance = Math.abs(
        chicken.position.z - obstacle.z
    );

    if (
        obstacleDistance < 5 &&
        Math.abs(chicken.position.x - obstacle.x) < 1.5
    ) {
        // Move away from obstacle
        chickenTargetX = obstacle.x > 0 ? -2.5 : 2.5;
        break;
    }
}

// Follow Panda and avoid obstacles
chicken.position.x +=
    (chickenTargetX - chicken.position.x) *
    chickenFollowSpeed * delta;

// Keep Chicken on road
chicken.position.x = THREE.MathUtils.clamp(
    chicken.position.x,
    -3.5,
    3.5
);


// Funny chicken movement

chicken.position.y =
    Math.abs(Math.sin(performance.now() * 0.008)) * 0.15;

chicken.rotation.z =
    Math.sin(performance.now() * 0.004) * 0.08;

// Flapping wings

// SPEED-BASED CHICKEN WING ANIMATION
const wingSpeed =
    selectedSpeed === "slow" ? 0.008 :
    selectedSpeed === "normal" ? 0.015 :
    0.035;

const wingMovement =
    selectedSpeed === "slow" ? 0.25 :
    selectedSpeed === "normal" ? 0.5 :
    0.85;

wings[0].rotation.z =
    Math.sin(performance.now() * wingSpeed) * wingMovement;

wings[1].rotation.z =
    -Math.sin(performance.now() * wingSpeed) * wingMovement;


// COLLISION DETECTION

const distanceZ = Math.abs(
    panda.position.z - chicken.position.z
);

const distanceX = Math.abs(
    panda.position.x - chicken.position.x
);
if (
    distanceZ < 1.3 &&
    distanceX < 1.3 &&
    !shieldActive
) {
    endGame();
}
// Check Panda and obstacle collision

for (const obstacle of obstacles) {

    const hitZ = Math.abs(
        panda.position.z - obstacle.z
    );

    const hitX = Math.abs(
        panda.position.x - obstacle.x
    );

    if (
        !shieldActive &&
        hitZ < 1.2 &&
        hitX < obstacle.width &&
        panda.position.y < 0.8
    ) {
        endGame();
        break;
    }
}

// UPDATE ENDLESS COINS
if (!gameOver && gameStarted) {
    recycleCoins();
}

// UPDATE ENDLESS TREES AND SCENERY
if (!gameOver && gameStarted) {
    recycleTrees();
    recycleWorldScenery();
}

// COIN COLLECTION

for (const coin of coins) {

    if (!coin.visible) continue;

    const distance = panda.position.distanceTo(
        coin.position
    );

    const distanceX = panda.position.x - coin.position.x;
const distanceZ = panda.position.z - coin.position.z;

if (Math.abs(distanceX) < 0.8 && Math.abs(distanceZ) < 1.2) {

    coin.visible = false;

    score += 10;
    coinsCollected++;
        // COIN COLLECTION SOUND
        playCoinSound();
        const coinMessage = document.getElementById("coin-message");

coinMessage.textContent = "🪙 +10";
coinMessage.style.display = "block";

setTimeout(() => {
    coinMessage.style.display = "none";
}, 800);

        scoreBox.textContent = "🪙 SCORE: " + score;
    }
}

// UPDATE ENDLESS DIAMONDS
if (!gameOver && gameStarted) {
    recycleDiamonds();
}

// DIAMOND COLLECTION

for (const diamond of diamonds) {

    if (!diamond.visible) continue;

   const distanceX = panda.position.x - diamond.position.x;
const distanceZ = panda.position.z - diamond.position.z;

const distance = Math.sqrt(
    distanceX * distanceX + distanceZ * distanceZ
);

    if (Math.abs(distanceX) < 0.8 && Math.abs(distanceZ) < 1.2) {
        createDiamondSparkles(diamond.position);

        diamond.visible = false;
        diamondsCollected++;

diamondCounter.textContent = "💎 Diamonds: " + diamondsCollected;
// INCREASE DIAMOND COMBO

diamondCombo++;
comboCounter.textContent = "🔥 COMBO: " + diamondCombo;
clearTimeout(comboResetTimer);

comboResetTimer = setTimeout(() => {
    diamondCombo = 0;
    comboBonus = 0;
    comboCounter.textContent = "🔥 COMBO: 0";
}, 4000);

if (diamondCombo === 2) {
    comboBonus = 100;
}
else if (diamondCombo === 3) {
    comboBonus = 200;
}
else if (diamondCombo >= 5) {
    comboBonus = 500;
}
else {
    comboBonus = 0;
}

score += comboBonus;

        score += 50;

        playDiamondSound();

       const diamondMessage = document.getElementById("diamond-message");
if (diamondCombo === 2) {
    diamondMessage.textContent = "🔥 DOUBLE COMBO! +100";
}
else if (diamondCombo === 3) {
    diamondMessage.textContent = "⚡ TRIPLE COMBO! +200";
}
else if (diamondCombo >= 5) {
    diamondMessage.textContent = "🏆 MEGA COMBO! +500";
}
else {
    diamondMessage.textContent = "💎 +50 BONUS!";
}

diamondMessage.style.display = "none";

void diamondMessage.offsetWidth;

diamondMessage.style.display = "block";

setTimeout(() => {
    diamondMessage.style.display = "none";
}, 1200);

        scoreBox.textContent = "💎 SCORE: " + score;
    }
}

// COLLECT SHIELD
if (
    shieldPower.visible &&
    panda.position.distanceTo(shieldPower.position) < 1.5
) {
    shieldPower.visible = false;
   shieldActive = true;
playShieldSound();
// CREATE BLUE SHIELD PARTICLES
createPowerUpParticles(0x0088ff);
shieldTimer = 8;

statusBox.textContent = "🛡️ SHIELD ACTIVATED!";
shieldNoticeTimer = 2.5;

shieldMessage.textContent = "🛡️ SHIELD ACTIVATED!";
shieldMessage.style.display = "none";

void shieldMessage.offsetWidth;

shieldMessage.style.display = "block";

setTimeout(() => {
    shieldMessage.style.display = "none";
}, 1800);
}


    // FORWARD AND BACKWARD
    let forward = 0;
    let sideways = 0;

    if (keys["ArrowUp"] || keys["KeyW"]) {
        forward = 1;
    }

    if (keys["ArrowDown"] || keys["KeyS"]) {
        forward = -1;
    }

    // LEFT AND RIGHT
    if (keys["ArrowLeft"] || keys["KeyA"]) {
        sideways = 1;
    }

    if (keys["ArrowRight"] || keys["KeyD"]) {
        sideways = -1;
    }

   // LION ROAR SLOW EFFECT
if (lionRoarActive) {

    lionRoarTimer -= delta;

    if (lionRoarTimer <= 0) {
        lionRoarActive = false;
        lionRoarTimer = 0;
    }
}

// GORILLA SLOW TIMER
if (gorillaSlowTimer > 0) {
    gorillaSlowTimer -= delta;

    if (gorillaSlowTimer < 0) {
        gorillaSlowTimer = 0;
    }
}

// COMBINED ENEMY SLOW EFFECT
const enemySlow =
    (lionRoarActive || gorillaSlowTimer > 0) ? 0.5 : 1;

// MOVE PANDA
panda.position.z += forward * currentSpeed * enemySlow * delta;
panda.position.x += sideways * moveSpeed * enemySlow * delta;

    // KEEP PANDA ON THE ROAD
    panda.position.x = THREE.MathUtils.clamp(
        panda.position.x, -3.5, 3.5
    );

    // JUMP PHYSICS
    if (isJumping) {

        panda.position.y += verticalSpeed * delta;
        verticalSpeed -= gravity * delta;

        if (panda.position.y <= 0) {
            panda.position.y = 0;
            verticalSpeed = 0;
            isJumping = false;
        }

    } else {

        // FUNNY BOUNCING WHILE RUNNING
        if (forward !== 0 || sideways !== 0) {
            panda.position.y =
                Math.abs(Math.sin(performance.now() * 0.012)) * 0.12;
        } else {
            panda.position.y = 0;
        }
    }

    // TURN PANDA TOWARDS MOVEMENT
    if (sideways !== 0) {
        panda.rotation.y = -sideways * 0.15;
    } else {
        panda.rotation.y = 0;
    }


// PANDA RUNNING ANIMATION

const running = forward !== 0 || sideways !== 0;

if (isJumping) {

    // Jump pose
    pandaArms[0].rotation.x = -0.8;
    pandaArms[1].rotation.x = -0.8;

    pandaLegs[0].rotation.x = 0.5;
    pandaLegs[1].rotation.x = -0.5;

} else if (running) {

    // Running arms and legs
    const swing = Math.sin(
        performance.now() * 0.015
    ) * 0.7;

    pandaArms[0].rotation.x = swing;
    pandaArms[1].rotation.x = -swing;

    pandaLegs[0].rotation.x = -swing;
    pandaLegs[1].rotation.x = swing;

} else {

    // Return to normal standing pose
    for (const arm of pandaArms) {
        arm.rotation.x *= 0.8;
    }

    for (const leg of pandaLegs) {
        leg.rotation.x *= 0.8;
    }
}

// BUNNY HOPPING ANIMATION
if (activePlayerCharacter === "bunny") {

    if (running && !isJumping) {

        const bunnyHop = Math.abs(
            Math.sin(performance.now() * 0.012)
        );

        // Body bouncing
        bunnyModel.position.y = bunnyHop * 0.35;

        // Arms movement
        bunnyArms[0].rotation.x = -bunnyHop * 0.8;
        bunnyArms[1].rotation.x = -bunnyHop * 0.8;

        // Legs movement
        bunnyLegs[0].rotation.x = bunnyHop * 0.6;
        bunnyLegs[1].rotation.x = -bunnyHop * 0.6;

    } else {

        bunnyModel.position.y = 0;

        bunnyArms.forEach(arm => {
            arm.rotation.x *= 0.8;
        });

        bunnyLegs.forEach(leg => {
            leg.rotation.x *= 0.8;
        });
    }
}

// FOX FAST RUNNING ANIMATION
if (activePlayerCharacter === "fox") {

    if (running && !isJumping) {

        const foxRun = Math.sin(
            performance.now() * 0.025
        );

        // Slight forward body movement
        foxModel.rotation.x = 0.12;

        // Fast arm movement
        foxArms[0].rotation.x = foxRun * 1.1;
        foxArms[1].rotation.x = -foxRun * 1.1;

        // Fast leg movement
        foxLegs[0].rotation.x = -foxRun * 1.2;
        foxLegs[1].rotation.x = foxRun * 1.2;

        // Tail movement
        foxModel.children.forEach(part => {
            if (part.geometry && part.geometry.type === "ConeGeometry") {
                part.rotation.x = Math.sin(
                    performance.now() * 0.012
                ) * 0.25;
            }
        });

    } else {
        foxModel.rotation.x = 0;
    }
}

// CAT AGILE RUNNING ANIMATION
if (activePlayerCharacter === "cat") {

    if (running && !isJumping) {

        const catRun = Math.sin(
            performance.now() * 0.022
        );

        // Agile body movement
        catModel.rotation.x = 0.08;

        // Quick arm movement
        catArms[0].rotation.x = catRun * 0.9;
        catArms[1].rotation.x = -catRun * 0.9;

        // Quick leg movement
        catLegs[0].rotation.x = -catRun;
        catLegs[1].rotation.x = catRun;

        // Tail swaying
        catModel.rotation.z = Math.sin(
            performance.now() * 0.009
        ) * 0.12;

    } else {
        catModel.rotation.x = 0;
        catModel.rotation.z = 0;
    }
}

// DIAMOND SPARKLE ANIMATION

for (let i = diamondSparkles.length - 1; i >= 0; i--) {

    const sparkle = diamondSparkles[i];

    sparkle.position.addScaledVector(
        sparkle.userData.velocity,
        delta
    );

    sparkle.userData.life -= delta;

    sparkle.material.opacity = Math.max(
        0,
        sparkle.userData.life / 0.5
    );

    if (sparkle.userData.life <= 0) {

        scene.remove(sparkle);
        sparkle.geometry.dispose();
        sparkle.material.dispose();

        diamondSparkles.splice(i, 1);
    }
}
// POWER-UP PARTICLE ANIMATION

for (let i = powerUpParticles.length - 1; i >= 0; i--) {

    const particle = powerUpParticles[i];

    particle.position.addScaledVector(
        particle.userData.velocity,
        delta
    );

    particle.userData.life -= delta;

    particle.material.opacity = Math.max(
        0,
        particle.userData.life / 0.8
    );

    if (particle.userData.life <= 0) {

        scene.remove(particle);

        particle.geometry.dispose();
        particle.material.dispose();

        powerUpParticles.splice(i, 1);
    }
}
    // THIRD-PERSON CAMERA FOLLOW
    cameraTarget.set(
        panda.position.x * 0.6,
        panda.position.y + 4,
        panda.position.z - 8
    );

    camera.position.lerp(cameraTarget, 5 * delta);

    // ENEMY DAMAGE SCREEN SHAKE
if (enemyDamageShake > 0) {

    enemyDamageShake -= delta;

    const shakeX = (Math.random() - 0.5) * enemyDamageShake * 12;
    const shakeY = (Math.random() - 0.5) * enemyDamageShake * 8;

    renderer.domElement.style.transform =
        `translate(${shakeX}px, ${shakeY}px)`;

    if (enemyDamageShake <= 0) {

        enemyDamageShake = 0;
        renderer.domElement.style.transform = "";
    }
}

    camera.lookAt(
        panda.position.x,
        panda.position.y + 1.5,
        panda.position.z + 5
    );

    // UPDATE DISTANCE
    const distance = Math.max(0, Math.floor(panda.position.z - 2));
    updateLevel(distance);
    if (shieldNoticeTimer > 0) {
    shieldNoticeTimer -= delta;
} else {
    statusBox.textContent = "🐼 DISTANCE: " + distance + " m";
}

    // RENDER
    renderer.render(scene, camera);
}

// 14. SCREEN RESIZE

window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);

});


// START GAME
animate();

document.getElementById("loading").style.display = "none";


document.querySelectorAll(".speed-btn").forEach(button => {
    button.addEventListener("click", () => {

        selectedSpeed = button.dataset.speed;
        // UPDATE CHICKEN FACE
updateChickenExpression();
        // UPDATE SPEED DISPLAY
document.getElementById("speedDisplay").textContent =
    "🏃 SPEED: " + selectedSpeed.toUpperCase();
        // UPDATE DIFFICULTY BASED ON SELECTED SPEED
const difficultyBox = document.getElementById("difficulty");

difficultyBox.textContent =
    selectedSpeed === "slow" ? "⚡ DIFFICULTY: EASY" :
    selectedSpeed === "normal" ? "⚡ DIFFICULTY: MEDIUM" :
    "⚡ DIFFICULTY: HARD";
        // HIGHLIGHT SELECTED SPEED
document.querySelectorAll(".speed-btn").forEach(btn => {
    btn.classList.remove("selected");
});

button.classList.add("selected");

        // Hide speed selection
        document.getElementById("speed-menu").style.display = "none";

        // Show existing ready screen
        document.getElementById("start-overlay").style.display = "flex";

        gameStarted = false;
    });
});

// ROTATING LOADING TIPS
const loadingTips = [
    "🐼 GET READY TO RUN!",
    "💎 COLLECT DIAMONDS FOR BONUS POINTS!",
    "⚡ USE YOUR SPECIAL ABILITIES!",
    "🐔 WATCH OUT FOR THE ENEMY!",
    "🌍 EXPLORE ALL FOUR WORLDS!",
    "🏆 RUN FAR AND BEAT YOUR HIGH SCORE!"
];

let loadingTipIndex = 0;

setInterval(() => {
    loadingTipIndex =
        (loadingTipIndex + 1) % loadingTips.length;

    const tipElement = document.getElementById("loadingTip");

    if (tipElement) {
        tipElement.textContent = loadingTips[loadingTipIndex];
    }
}, 2500);

// CRAZY ESCAPE LOADING PROGRESS

let loadingPercent = 0;

const loadingTimer = setInterval(() => {

    loadingPercent += 1;

    document.getElementById("loading-progress").style.width =
        loadingPercent + "%";

    document.getElementById("loading-percentage").textContent =
        loadingPercent + "%";

    if (loadingPercent >= 100) {
    clearInterval(loadingTimer);

    document.querySelector(".loading-text").textContent =
        "LOADING COMPLETE!";

    document.getElementById("loadingStartButton").style.display = "block";
}

}, 40);

// CHARACTER SELECTION VARIABLES
// ACTIVATE CHARACTER SPECIAL ABILITY
function activateCharacterAbility() {

    if (!gameStarted || gameOver || characterAbilityCooldown > 0) return;

    characterAbilityActive = true;
    characterAbilityTimer = CHARACTER_ABILITY_DURATION;
    characterAbilityCooldown = 15;
   

   // PANDA - SUPER SHIELD
if (activePlayerCharacter === "panda") {

    shieldActive = true;
    shieldTimer = 3;

    playShieldSound();
    createPowerUpParticles(0x0088ff);

   
    shieldNoticeTimer = 2.5;

    shieldMessage.textContent = "🐼 SUPER SHIELD ACTIVATED!";
    shieldMessage.style.display = "block";

    setTimeout(() => {
        shieldMessage.style.display = "none";
    }, 1800);
}
    // FOX - SPEED BURST
   // FOX - SPEED BURST
else if (activePlayerCharacter === "fox") {

    speedBoostActive = true;
    speedBoostTimer = 4;

    playSpeedSound();

    // YELLOW SPEED PARTICLES
    createPowerUpParticles(0xffff00);

    
    shieldNoticeTimer = 2.5;

    // SHOW SPEED POPUP
    speedMessage.textContent = "🦊 FOX SPEED BURST!";

    speedMessage.style.display = "none";
    void speedMessage.offsetWidth;
    speedMessage.style.display = "block";

    setTimeout(() => {
        speedMessage.style.display = "none";
    }, 1800);
}

    // BUNNY - SUPER JUMP
else if (activePlayerCharacter === "bunny") {

    bunnyJumpMultiplier = 2;

    
    shieldNoticeTimer = 2.5;

    createPowerUpParticles(0xff8fa3);
}

    // CAT - QUICK DODGE
    // CAT - QUICK DODGE
else if (activePlayerCharacter === "cat") {

    catDodgeActive = true;
    catDodgeTimer = 0.35;

    catDodgeStartX = panda.position.x;

    // Dodge toward the available side
    catDodgeDirection = panda.position.x > 0 ? -1 : 1;

    
    shieldNoticeTimer = 2.5;

    createPowerUpParticles(0xff8fa3);
}
}

// CHICKEN PECK ATTACK
function activateChickenPeck() {

    if (selectedEnemy !== "chicken") return;
    if (chickenPeckActive) return;

    chickenPeckActive = true;
    chickenPeckTimer = 0.6;
    // CHICKEN DAMAGE IMPACT
enemyDamageShake = 0.15;

    chickenOriginalZ = chicken.position.z;

    statusBox.textContent = "🐔 CHICKEN PECK ATTACK!";
}

// WOLF POUNCE ATTACK
function activateWolfPounce() {

    if (selectedEnemy !== "wolf") return;
    if (wolfPounceActive) return;

    wolfPounceActive = true;
    wolfPounceTimer = 1;
    // WOLF HEAVY IMPACT
enemyDamageShake = 0.35;

    wolfPounceStartY = wolfModel.position.y;
    wolfPounceStartZ = wolfModel.position.z;
}

// LION ROAR ATTACK
function activateLionRoar() {

    if (selectedEnemy !== "lion") return;
    if (lionRoarActive) return;

    lionRoarActive = true;
    lionRoarTimer = 2;
    // LION ROAR IMPACT
enemyDamageShake = 0.25;
    playLionRoarSound();

}

// GORILLA GROUND SMASH
function activateGorillaSmash() {

    if (selectedEnemy !== "gorilla") return;
    if (gorillaSmashActive) return;

    gorillaSmashActive = true;
    gorillaSmashTimer = 1.2;
    // GORILLA HEAVY GROUND IMPACT
enemyDamageShake = 0.55;
    gorillaSmashPhase = 0;
    
}

// PLAYER CHARACTER SELECTION
document.querySelectorAll(".player-character-btn").forEach(button => {
    button.addEventListener("click", () => {

        document.querySelectorAll(".player-character-btn")
            .forEach(btn => btn.classList.remove("selected"));

        button.classList.add("selected");

        selectedPlayer = button.dataset.player;
       
    });
});

// ENEMY CHARACTER SELECTION
document.querySelectorAll(".enemy-character-btn").forEach(button => {
    button.addEventListener("click", () => {

        document.querySelectorAll(".enemy-character-btn")
            .forEach(btn => btn.classList.remove("selected"));

        button.classList.add("selected");

        selectedEnemy = button.dataset.enemy;
    });
});

// BACK TO PLAYER SELECTION
document.getElementById("backToPlayerButton").addEventListener("click", () => {

    document.getElementById("enemy-character-menu").style.display = "none";

    document.getElementById("player-character-menu").style.display = "flex";

});
// DEFAULT PLAYER HIGHLIGHT
document.querySelector('[data-player="panda"]').classList.add("selected");

// DEFAULT ENEMY HIGHLIGHT
document.querySelector('[data-enemy="chicken"]').classList.add("selected");
// BACK TO LOADING SCREEN
document.getElementById("backToLoadingButton")
    .addEventListener("click", () => {

        document.getElementById("player-character-menu").style.display = "none";
        document.getElementById("loading-screen").style.display = "flex";

    });
// PLAYER SELECTION CONTINUE
document.getElementById("confirmPlayerButton")
    .addEventListener("click", () => {
        applyPlayerCharacter(selectedPlayer);

        document.getElementById("player-character-menu").style.display = "none";

        document.getElementById("enemy-character-menu").style.display = "flex";

    });

    // ENEMY SELECTION CONTINUE
document.getElementById("confirmEnemyButton")
    .addEventListener("click", () => {
        applyEnemyCharacter(selectedEnemy);

        document.getElementById("enemy-character-menu").style.display = "none";

        document.getElementById("environment-menu").style.display = "flex";

    });

    // BACK TO ENEMY SELECTION
document.getElementById("backToEnemyButton").addEventListener("click", () => {

    document.getElementById("environment-menu").style.display = "none";

    document.getElementById("enemy-character-menu").style.display = "flex";

});

// BACK TO WORLD SELECTION
document.getElementById("backToWorldButton").addEventListener("click", () => {

    document.getElementById("speed-menu").style.display = "none";

    document.getElementById("environment-menu").style.display = "flex";

});
