// 🥷 Shadow Blade - A Ninja Platformer
// Built by Kestrelune for Paul's kid

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.getElementById('loading').style.display = 'none';

// Game constants
const TILE = 32;
const COLS = 25;
const ROWS = 18;
canvas.width = COLS * TILE;
canvas.height = ROWS * TILE;

const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const MOVE_SPEED = 2.5;
const MAX_FALL = 12;
const WALL_JUMP_FORCE_X = 8;
const WALL_JUMP_FORCE_Y = -11;
const ATTACK_DURATION = 15;
const ATTACK_RANGE = 40;
const SHURIKEN_SPEED = 8;
const ENEMY_SPEED = 1.2;
const PARTICLE_COUNT = 8;

// Colors
const COLORS = {
  sky: ['#1a1a2e', '#16213e', '#0f3460'],
  ninja: '#1a1a2e',
  ninjaAccent: '#e94560',
  ninjaBelt: '#e94560',
  ninjaEyes: '#fff',
  ninjaBand: '#e94560',
  ground: '#2d2d44',
  groundTop: '#44446a',
  platform: '#3d3d5c',
  platformTop: '#5a5a8a',
  spike: '#e94560',
  coin: '#ffd700',
  coinShine: '#fff8dc',
  shuriken: '#c0c0c0',
  shurikenShine: '#ffffff',
  enemy: '#4a0e0e',
  enemyEyes: '#ff4444',
  bg1: '#12122a',
  bg2: '#1a1a3e',
  bg3: '#222252',
  lava: '#ff4500',
  lavaGlow: '#ff6a00',
  portal: '#00ffaa',
  portalGlow: '#00cc88',
  heart: '#e94560',
  text: '#ffffff',
  textShadow: '#000000',
  star: '#ffffff',
};

// Tile types
const T = {
  AIR: 0,
  GROUND: 1,
  PLATFORM: 2,
  SPIKE: 3,
  COIN: 4,
  PORTAL: 5,
  ENEMY_PATROL: 6,
  SPRING: 7,
  MOVING_PLAT: 8,
  SHURIKEN_PICKUP: 9,
  HEART: 10,
  CHECKPOINT: 11,
  LAVA: 12,
  DECORATION: 13,
};

// ==========================================
// LEVELS
// ==========================================
const LEVELS = [
  {
    name: "The Awakening",
    bg: 0,
    map: [
      ".........................",
      ".........................",
      ".........................",
      ".........................",
      ".......cccc..............",
      "......pppppp.............",
      ".........................",
      "..P..............s..c.c..",
      ".ggg...........ggggggggg.",
      ".........................",
      "...........pp............",
      "..c.c..................c.",
      ".ggggg......c..c..gggggg.",
      "...........gggggg........",
      "....................E....",
      ".....s.c.c.c.c.s..ggggg.",
      ".ggggggggggggggggggg..X..",
      "ggggggggggggggggggggggggg",
    ],
  },
  {
    name: "Rooftop Run",
    bg: 1,
    map: [
      ".........................",
      "..P.........c............",
      ".ggg........c............",
      "..........ppppp..........",
      ".........................",
      ".....pp..........cc......",
      "................gggg.....",
      "...........E.............",
      "..c.c....ggggg......pp...",
      ".ggggg...................",
      "..............c.c.c......",
      "...pp....E..ggggggg.....",
      "........ggggg............",
      ".......................s.",
      "..c.s...........c.c.ggg.",
      ".ggggg...pp....ggggg....",
      "..............s......X..",
      "ggggggggggggggggggggggggg",
    ],
  },
  {
    name: "The Gauntlet",
    bg: 2,
    map: [
      ".........................",
      ".........................",
      "..P...........s..........",
      ".ggg.........ggg.........",
      ".........................",
      "......c.c.c.............",
      ".....ggggggg....E.......",
      "...............ggggg....",
      ".........................",
      "..E.........s...........",
      ".ggggg.....ggg..........",
      "......................c..",
      "...........E......c.ggg.",
      "..pp......ggggg..ggg....",
      ".........................",
      ".c.c.s...c.c.c.s...c.X..",
      ".ggggggggggggggggggggggg.",
      "ggggggggggggggggggggggggg",
    ],
  },
  {
    name: "Shadow Temple",
    bg: 0,
    map: [
      ".........................",
      "..P.................c.c..",
      ".ggg...............ggggg.",
      ".........................",
      "......c..E...............",
      ".....ggggggg.............",
      ".........................",
      "..............s.c.c......",
      "..E..........ggggggg....",
      ".ggggg...................",
      "....................E....",
      "...pp.....c.c....ggggg..",
      ".........ggggg..........",
      ".........................",
      ".s.c.c.c.c.c.c.c.c.s.X..",
      ".ggggggggggggggggggggggg.",
      "ggggggggggggggggggggggggg",
      "ggggggggggggggggggggggggg",
    ],
  },
  {
    name: "Final Showdown",
    bg: 2,
    map: [
      ".........................",
      ".........................",
      "..P..............s.......",
      ".ggg............ggg.....",
      "..........E.............",
      "........ggggg...........",
      "...c.c..................",
      "..ggggg.........E.......",
      "...............ggggg....",
      ".........................",
      "..E......s....c.c.c....",
      ".ggggg..ggg..ggggggg...",
      ".........................",
      "...s..E....E....E..s....",
      "..ggggggggggggggggggg...",
      "..c.c.c.c.c.c.c.c.c.X..",
      ".ggggggggggggggggggggggg.",
      "ggggggggggggggggggggggggg",
    ],
  },
];

// ==========================================
// GAME STATE
// ==========================================
let state = {
  screen: 'title', // title, game, gameover, win, levelIntro
  level: 0,
  score: 0,
  lives: 3,
  shurikens: 3,
  coins: 0,
  totalCoins: 0,
  player: null,
  enemies: [],
  particles: [],
  projectiles: [],
  floatingTexts: [],
  tiles: [],
  checkpoint: null,
  screenShake: 0,
  introTimer: 0,
  stars: [],
  time: 0,
};

// Generate background stars
function generateStars() {
  state.stars = [];
  for (let i = 0; i < 60; i++) {
    state.stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.7,
      size: Math.random() * 2 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.01,
    });
  }
}

// ==========================================
// SPRITE DRAWING
// ==========================================
function drawNinja(x, y, facing, frame, attacking, wallSliding, crouching) {
  ctx.save();
  ctx.translate(x, y);
  if (facing === -1) {
    ctx.scale(-1, 1);
  }
  
  const bob = Math.sin(frame * 0.15) * 1.5;
  const h = crouching ? 20 : 28;
  const yOff = crouching ? 8 : 0;
  
  // Body
  ctx.fillStyle = '#222244';
  ctx.fillRect(-8, -h + yOff + bob, 16, h - 4);
  
  // Belt/sash
  ctx.fillStyle = COLORS.ninjaBand;
  ctx.fillRect(-8, -14 + yOff + bob, 16, 3);
  
  // Head
  ctx.fillStyle = '#222244';
  ctx.fillRect(-7, -h - 8 + yOff + bob, 14, 12);
  
  // Headband
  ctx.fillStyle = COLORS.ninjaBand;
  ctx.fillRect(-8, -h - 3 + yOff + bob, 17, 3);
  // Headband tail
  ctx.fillStyle = COLORS.ninjaAccent;
  ctx.fillRect(-12, -h - 4 + yOff + bob, 5, 2);
  ctx.fillRect(-14, -h - 2 + yOff + bob, 4, 2);
  
  // Eyes
  ctx.fillStyle = COLORS.ninjaEyes;
  ctx.fillRect(1, -h - 4 + yOff + bob, 4, 3);
  // Pupil
  ctx.fillStyle = '#000';
  ctx.fillRect(3, -h - 3 + yOff + bob, 2, 2);
  
  // Sword on back
  if (!attacking) {
    ctx.fillStyle = '#888';
    ctx.fillRect(-3, -h - 14 + yOff + bob, 2, 14);
    ctx.fillStyle = '#daa520';
    ctx.fillRect(-4, -h - 2 + yOff + bob, 4, 3);
  }
  
  // Attack slash
  if (attacking) {
    ctx.fillStyle = '#aaa';
    ctx.fillRect(8, -22 + yOff + bob, 22, 3);
    ctx.fillRect(10, -24 + yOff + bob, 18, 2);
    ctx.fillRect(10, -19 + yOff + bob, 18, 2);
    // Slash trail
    ctx.fillStyle = 'rgba(233, 69, 96, 0.5)';
    ctx.fillRect(12, -28 + yOff + bob, 20, 2);
    ctx.fillRect(14, -30 + yOff + bob, 16, 2);
  }
  
  // Legs (animated)
  ctx.fillStyle = '#1a1a3a';
  if (Math.abs(frame % 20 - 10) > 5) {
    ctx.fillRect(-6, 0 + bob, 5, 6);
    ctx.fillRect(1, -2 + bob, 5, 6);
  } else {
    ctx.fillRect(-5, -1 + bob, 5, 6);
    ctx.fillRect(0, 1 + bob, 5, 6);
  }
  
  // Wall slide dust
  if (wallSliding) {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(-8 + Math.random() * 4, -10 + i * 8, 3, 3);
    }
  }
  
  ctx.restore();
}

function drawEnemy(x, y, type, frame, hp) {
  ctx.save();
  ctx.translate(x, y);
  
  const bob = Math.sin(frame * 0.1) * 2;
  
  // Body
  ctx.fillStyle = '#3d0000';
  ctx.fillRect(-10, -24 + bob, 20, 24);
  
  // Armor lines
  ctx.fillStyle = '#5a0000';
  ctx.fillRect(-10, -20 + bob, 20, 2);
  ctx.fillRect(-10, -14 + bob, 20, 2);
  
  // Head
  ctx.fillStyle = '#2d0000';
  ctx.fillRect(-8, -34 + bob, 16, 12);
  
  // Evil eyes
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(-5, -30 + bob, 4, 3);
  ctx.fillRect(1, -30 + bob, 4, 3);
  // Glow
  ctx.fillStyle = 'rgba(255,0,0,0.3)';
  ctx.fillRect(-7, -32 + bob, 14, 7);
  
  // Horns
  ctx.fillStyle = '#4a0000';
  ctx.fillRect(-10, -38 + bob, 3, 6);
  ctx.fillRect(7, -38 + bob, 3, 6);
  
  // Weapon
  ctx.fillStyle = '#666';
  ctx.fillRect(10, -30 + bob, 3, 20);
  ctx.fillStyle = '#888';
  ctx.fillRect(8, -32 + bob, 7, 4);
  
  // HP bar
  if (hp < 3) {
    ctx.fillStyle = '#300';
    ctx.fillRect(-12, -42, 24, 4);
    ctx.fillStyle = '#f00';
    ctx.fillRect(-12, -42, 24 * (hp / 3), 4);
  }
  
  ctx.restore();
}

function drawShuriken(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  
  ctx.fillStyle = COLORS.shuriken;
  // 4-pointed star
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3, -2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-3, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  
  // Center
  ctx.fillStyle = COLORS.shurikenShine;
  ctx.fillRect(-2, -2, 4, 4);
  
  ctx.restore();
}

function drawCoin(x, y, frame) {
  const stretch = Math.abs(Math.sin(frame * 0.05));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(stretch, 1);
  
  // Coin body
  ctx.fillStyle = COLORS.coin;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  
  // Shine
  ctx.fillStyle = COLORS.coinShine;
  ctx.fillRect(-2, -6, 3, 3);
  
  ctx.restore();
}

function drawSpring(x, y, compressed) {
  ctx.fillStyle = '#ff6600';
  const h = compressed ? 8 : 16;
  ctx.fillRect(x - 10, y - h, 20, h);
  ctx.fillStyle = '#ff8833';
  ctx.fillRect(x - 12, y - h, 24, 4);
  // Coil lines
  ctx.fillStyle = '#cc4400';
  for (let i = 4; i < h; i += 4) {
    ctx.fillRect(x - 8, y - i, 16, 1);
  }
}

function drawPortal(x, y, frame) {
  ctx.save();
  ctx.translate(x, y);
  
  // Glow
  const pulse = Math.sin(frame * 0.08) * 0.3 + 0.7;
  ctx.fillStyle = `rgba(0, 255, 170, ${pulse * 0.2})`;
  ctx.beginPath();
  ctx.arc(0, -16, 24, 0, Math.PI * 2);
  ctx.fill();
  
  // Portal ring
  ctx.strokeStyle = COLORS.portal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -16, 14, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  
  // Inner swirl
  ctx.strokeStyle = COLORS.portalGlow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -16, 8, 14, frame * 0.05, 0, Math.PI * 2);
  ctx.stroke();
  
  // Sparkles
  for (let i = 0; i < 4; i++) {
    const angle = frame * 0.03 + i * Math.PI / 2;
    const r = 18;
    ctx.fillStyle = COLORS.portal;
    ctx.fillRect(Math.cos(angle) * r - 1, -16 + Math.sin(angle) * r - 1, 3, 3);
  }
  
  ctx.restore();
}

// ==========================================
// LEVEL PARSING
// ==========================================
function loadLevel(n) {
  const level = LEVELS[n];
  state.tiles = [];
  state.enemies = [];
  state.projectiles = [];
  state.particles = [];
  state.floatingTexts = [];
  state.coins = 0;
  state.shurikens = 3;
  state.totalCoins = 0;
  
  const map = level.map;
  for (let r = 0; r < ROWS; r++) {
    state.tiles[r] = [];
    for (let c = 0; c < COLS; c++) {
      const ch = (map[r] && map[r][c]) || '.';
      let tile = T.AIR;
      
      switch(ch) {
        case 'g': tile = T.GROUND; break;
        case 'p': tile = T.PLATFORM; break;
        case '^': tile = T.SPIKE; break;
        case 'c': tile = T.COIN; state.totalCoins++; break;
        case 'X': tile = T.PORTAL; break;
        case 's': tile = T.SHURIKEN_PICKUP; break;
        case 'h': tile = T.HEART; break;
        case 'S': tile = T.SPRING; break;
        case 'L': tile = T.LAVA; break;
        case 'P':
          state.player = {
            x: c * TILE + TILE / 2,
            y: r * TILE + TILE - 1,
            vx: 0,
            vy: 0,
            facing: 1,
            grounded: false,
            wallSliding: false,
            wallDir: 0,
            attacking: 0,
            attackCooldown: 0,
            frame: 0,
            crouching: false,
            invincible: 0,
            coyoteTime: 0,
            jumpBuffer: 0,
            dead: false,
            dashCooldown: 0,
            dashing: 0,
          };
          state.checkpoint = { x: c * TILE + TILE / 2, y: r * TILE + TILE - 1 };
          break;
        case 'E':
          state.enemies.push({
            x: c * TILE + TILE / 2,
            y: r * TILE + TILE - 1,
            vx: ENEMY_SPEED,
            hp: 3,
            frame: 0,
            startX: c * TILE + TILE / 2,
            patrolDist: 80,
            hit: 0,
            dead: false,
          });
          break;
      }
      
      state.tiles[r][c] = tile;
    }
  }
  
  generateStars();
}

// ==========================================
// PARTICLES
// ==========================================
function spawnParticles(x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed - 2,
      life: 30 + Math.random() * 20,
      maxLife: 50,
      color: color,
      size: Math.random() * 4 + 2,
    });
  }
}

function spawnFloatingText(x, y, text, color) {
  state.floatingTexts.push({ x, y, text, color, life: 40 });
}

// ==========================================
// INPUT
// ==========================================
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
    e.preventDefault();
  }
  
  // State transitions
  if (state.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
    startGame();
  }
  if (state.screen === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) {
    state.screen = 'title';
  }
  if (state.screen === 'win' && (e.code === 'Space' || e.code === 'Enter')) {
    state.screen = 'title';
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

// Touch controls
let touchLeft = false, touchRight = false, touchJump = false, touchAttack = false, touchShuriken = false;

canvas.addEventListener('touchstart', handleTouch, { passive: false });
canvas.addEventListener('touchmove', handleTouch, { passive: false });
canvas.addEventListener('touchend', e => {
  e.preventDefault();
  touchLeft = touchRight = touchJump = touchAttack = touchShuriken = false;
});

function handleTouch(e) {
  e.preventDefault();
  touchLeft = touchRight = touchJump = touchAttack = touchShuriken = false;
  
  for (const touch of e.touches) {
    const rect = canvas.getBoundingClientRect();
    const x = (touch.clientX - rect.left) / rect.width;
    const y = (touch.clientY - rect.top) / rect.height;
    
    if (state.screen === 'title' || state.screen === 'gameover' || state.screen === 'win') {
      startGame();
      return;
    }
    
    // Left side: movement
    if (x < 0.15) touchLeft = true;
    else if (x < 0.3) touchRight = true;
    
    // Right side: actions
    if (x > 0.85 && y > 0.5) touchJump = true;
    if (x > 0.7 && x < 0.85 && y > 0.5) touchAttack = true;
    if (x > 0.7 && y < 0.5) touchShuriken = true;
  }
}

function isLeft() { return keys['ArrowLeft'] || keys['KeyA'] || touchLeft; }
function isRight() { return keys['ArrowRight'] || keys['KeyD'] || touchRight; }
function isJump() { return keys['Space'] || keys['ArrowUp'] || keys['KeyW'] || touchJump; }
function isAttack() { return keys['KeyZ'] || keys['KeyJ'] || touchAttack; }
function isShuriken() { return keys['KeyX'] || keys['KeyK'] || touchShuriken; }
function isDown() { return keys['ArrowDown'] || keys['KeyS']; }

// ==========================================
// COLLISION
// ==========================================
function tileAt(x, y) {
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return T.GROUND;
  return state.tiles[r][c];
}

function isSolid(x, y) {
  const t = tileAt(x, y);
  return t === T.GROUND || t === T.PLATFORM;
}

function isSolidBelow(x, y) {
  const t = tileAt(x, y);
  return t === T.GROUND;
}

// ==========================================
// GAME LOGIC
// ==========================================
function startGame() {
  state.screen = 'levelIntro';
  state.level = 0;
  state.score = 0;
  state.lives = 3;
  state.introTimer = 120;
  loadLevel(0);
}

function nextLevel() {
  state.level++;
  if (state.level >= LEVELS.length) {
    state.screen = 'win';
    return;
  }
  state.introTimer = 120;
  state.screen = 'levelIntro';
  loadLevel(state.level);
}

function killPlayer() {
  if (state.player.invincible > 0 || state.player.dead) return;
  
  state.lives--;
  spawnParticles(state.player.x, state.player.y - 16, '#e94560', 20, 6);
  state.screenShake = 10;
  
  if (state.lives <= 0) {
    state.player.dead = true;
    setTimeout(() => { state.screen = 'gameover'; }, 1000);
  } else {
    state.player.invincible = 90;
    state.player.x = state.checkpoint.x;
    state.player.y = state.checkpoint.y;
    state.player.vx = 0;
    state.player.vy = 0;
  }
}

function hitEnemy(enemy) {
  enemy.hp--;
  enemy.hit = 10;
  spawnParticles(enemy.x, enemy.y - 16, '#ff4444', 8, 4);
  state.screenShake = 5;
  
  if (enemy.hp <= 0) {
    enemy.dead = true;
    state.score += 100;
    spawnParticles(enemy.x, enemy.y - 16, '#ff0000', 15, 6);
    spawnFloatingText(enemy.x, enemy.y - 30, '+100', '#ff4444');
  }
}

let prevJump = false;
let prevAttack = false;
let prevShuriken = false;

function update() {
  state.time++;
  
  if (state.screen === 'levelIntro') {
    state.introTimer--;
    if (state.introTimer <= 0) state.screen = 'game';
    return;
  }
  
  if (state.screen !== 'game') return;
  
  const p = state.player;
  if (!p || p.dead) return;
  
  p.frame++;
  
  // Movement
  let moveX = 0;
  if (isLeft()) moveX = -1;
  if (isRight()) moveX = 1;
  
  if (moveX !== 0) p.facing = moveX;
  
  p.crouching = isDown() && p.grounded;
  
  if (p.dashing > 0) {
    p.dashing--;
    p.vx = p.facing * 12;
    p.vy = 0;
    spawnParticles(p.x, p.y - 14, 'rgba(233,69,96,0.5)', 2, 2);
  } else if (!p.crouching) {
    p.vx = moveX * MOVE_SPEED;
  } else {
    p.vx = 0;
  }
  
  // Gravity
  p.vy += GRAVITY;
  if (p.vy > MAX_FALL) p.vy = MAX_FALL;
  
  // Coyote time
  if (p.grounded) p.coyoteTime = 6;
  else if (p.coyoteTime > 0) p.coyoteTime--;
  
  // Jump buffer
  const jumpPressed = isJump() && !prevJump;
  if (jumpPressed) p.jumpBuffer = 8;
  else if (p.jumpBuffer > 0) p.jumpBuffer--;
  
  // Jump
  if (p.jumpBuffer > 0 && p.coyoteTime > 0) {
    p.vy = JUMP_FORCE;
    p.jumpBuffer = 0;
    p.coyoteTime = 0;
    spawnParticles(p.x, p.y, '#ffffff', 4, 3);
  }
  
  // Wall slide
  p.wallSliding = false;
  if (!p.grounded && p.vy > 0) {
    const wallCheckDist = 10;
    if (isSolid(p.x - wallCheckDist, p.y - 10) && moveX === -1) {
      p.wallSliding = true;
      p.wallDir = -1;
      p.vy = Math.min(p.vy, 2);
    } else if (isSolid(p.x + wallCheckDist, p.y - 10) && moveX === 1) {
      p.wallSliding = true;
      p.wallDir = 1;
      p.vy = Math.min(p.vy, 2);
    }
  }
  
  // Wall jump
  if (jumpPressed && p.wallSliding) {
    p.vx = -p.wallDir * WALL_JUMP_FORCE_X;
    p.vy = WALL_JUMP_FORCE_Y;
    p.facing = -p.wallDir;
    p.wallSliding = false;
    spawnParticles(p.x + p.wallDir * 10, p.y - 10, '#ffffff', 6, 4);
  }
  
  // Variable jump height
  if (!isJump() && p.vy < -2) {
    p.vy *= 0.7;
  }
  
  // Attack
  if (isAttack() && !prevAttack && p.attacking <= 0 && p.attackCooldown <= 0) {
    p.attacking = ATTACK_DURATION;
    p.attackCooldown = 20;
    spawnParticles(p.x + p.facing * 20, p.y - 14, '#aaa', 4, 3);
  }
  if (p.attacking > 0) p.attacking--;
  if (p.attackCooldown > 0) p.attackCooldown--;
  
  // Shuriken
  if (isShuriken() && !prevShuriken && state.shurikens > 0) {
    state.shurikens--;
    state.projectiles.push({
      x: p.x + p.facing * 12,
      y: p.y - 16,
      vx: p.facing * SHURIKEN_SPEED,
      vy: 0,
      angle: 0,
      life: 60,
      type: 'shuriken',
    });
  }
  
  prevJump = isJump();
  prevAttack = isAttack();
  prevShuriken = isShuriken();
  
  // Invincibility
  if (p.invincible > 0) p.invincible--;
  
  // Apply velocity with collision
  // Horizontal
  const newX = p.x + p.vx;
  if (!isSolid(newX - 8, p.y - 2) && !isSolid(newX + 8, p.y - 2) &&
      !isSolid(newX - 8, p.y - 20) && !isSolid(newX + 8, p.y - 20)) {
    p.x = newX;
  } else {
    p.vx = 0;
  }
  
  // Vertical
  const newY = p.y + p.vy;
  p.grounded = false;
  if (p.vy >= 0) {
    if (isSolid(p.x - 6, newY) || isSolid(p.x + 6, newY)) {
      p.y = Math.floor(newY / TILE) * TILE;
      p.vy = 0;
      p.grounded = true;
    } else {
      p.y = newY;
    }
  } else {
    if (isSolid(p.x - 6, newY - 28) || isSolid(p.x + 6, newY - 28)) {
      p.vy = 0;
    } else {
      p.y = newY;
    }
  }
  
  // Keep in bounds
  p.x = Math.max(10, Math.min(canvas.width - 10, p.x));
  if (p.y > canvas.height + 50) {
    killPlayer();
  }
  
  // Tile interactions
  const tileC = Math.floor(p.x / TILE);
  const tileR = Math.floor((p.y - 14) / TILE);
  
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = tileR + dr;
      const c = tileC + dc;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
      const tile = state.tiles[r][c];
      
      if (tile === T.COIN) {
        state.tiles[r][c] = T.AIR;
        state.coins++;
        state.score += 50;
        spawnParticles(c * TILE + 16, r * TILE + 16, COLORS.coin, 8, 4);
        spawnFloatingText(c * TILE + 16, r * TILE, '+50', COLORS.coin);
      }
      
      if (tile === T.SHURIKEN_PICKUP) {
        state.tiles[r][c] = T.AIR;
        state.shurikens += 3;
        spawnParticles(c * TILE + 16, r * TILE + 16, COLORS.shuriken, 6, 3);
        spawnFloatingText(c * TILE + 16, r * TILE, '+3 ★', '#c0c0c0');
      }
      
      if (tile === T.HEART) {
        state.tiles[r][c] = T.AIR;
        state.lives = Math.min(state.lives + 1, 5);
        spawnParticles(c * TILE + 16, r * TILE + 16, COLORS.heart, 8, 4);
        spawnFloatingText(c * TILE + 16, r * TILE, '+1 ♥', COLORS.heart);
      }
      
      if (tile === T.PORTAL) {
        const px = c * TILE + 16;
        const py = r * TILE + 16;
        const dist = Math.hypot(p.x - px, (p.y - 14) - py);
        if (dist < 24) {
          state.score += 200;
          spawnParticles(p.x, p.y - 14, COLORS.portal, 20, 6);
          nextLevel();
          return;
        }
      }
      
      if (tile === T.SPIKE || tile === T.LAVA) {
        const sx = c * TILE + 16;
        const sy = r * TILE + 16;
        if (Math.hypot(p.x - sx, (p.y - 14) - sy) < 18) {
          killPlayer();
        }
      }
      
      if (tile === T.SPRING) {
        const sx = c * TILE + 16;
        const sy = r * TILE;
        if (p.grounded && Math.abs(p.x - sx) < 14 && Math.abs(p.y - sy) < 8) {
          p.vy = JUMP_FORCE * 1.5;
          p.grounded = false;
          spawnParticles(sx, sy, '#ff6600', 6, 4);
        }
      }
    }
  }
  
  // Enemy updates
  for (const enemy of state.enemies) {
    if (enemy.dead) continue;
    
    enemy.frame++;
    if (enemy.hit > 0) enemy.hit--;
    
    // Patrol
    enemy.x += enemy.vx;
    if (Math.abs(enemy.x - enemy.startX) > enemy.patrolDist) {
      enemy.vx *= -1;
    }
    
    // Check ground ahead
    const aheadX = enemy.x + enemy.vx * 20;
    if (!isSolid(aheadX, enemy.y + 4)) {
      enemy.vx *= -1;
    }
    
    // Player collision
    const dist = Math.hypot(p.x - enemy.x, (p.y - 14) - (enemy.y - 16));
    if (dist < 24 && p.invincible <= 0) {
      // Stomp from above
      if (p.vy > 0 && p.y - 14 < enemy.y - 20) {
        p.vy = JUMP_FORCE * 0.7;
        hitEnemy(enemy);
      } else if (p.attacking > 0) {
        // Sword attack
        const attackDist = Math.hypot(p.x + p.facing * 20 - enemy.x, (p.y - 14) - (enemy.y - 16));
        if (attackDist < ATTACK_RANGE) {
          hitEnemy(enemy);
        }
      } else {
        killPlayer();
      }
    }
    
    // Attack check (even without collision, sword has range)
    if (p.attacking > 0 && p.attacking > ATTACK_DURATION - 5) {
      const attackX = p.x + p.facing * 25;
      const attackDist = Math.hypot(attackX - enemy.x, (p.y - 14) - (enemy.y - 16));
      if (attackDist < ATTACK_RANGE) {
        hitEnemy(enemy);
      }
    }
  }
  state.enemies = state.enemies.filter(e => !e.dead);
  
  // Projectile updates
  for (const proj of state.projectiles) {
    proj.x += proj.vx;
    proj.y += proj.vy;
    proj.angle += 0.3;
    proj.life--;
    
    // Hit walls
    if (isSolid(proj.x, proj.y)) {
      proj.life = 0;
      spawnParticles(proj.x, proj.y, '#888', 4, 3);
    }
    
    // Hit enemies
    for (const enemy of state.enemies) {
      if (enemy.dead) continue;
      const dist = Math.hypot(proj.x - enemy.x, proj.y - (enemy.y - 16));
      if (dist < 20) {
        hitEnemy(enemy);
        hitEnemy(enemy); // Shurikens do double damage
        proj.life = 0;
        break;
      }
    }
  }
  state.projectiles = state.projectiles.filter(p => p.life > 0);
  
  // Particle updates
  for (const part of state.particles) {
    part.x += part.vx;
    part.y += part.vy;
    part.vy += 0.1;
    part.life--;
  }
  state.particles = state.particles.filter(p => p.life > 0);
  
  // Floating text updates
  for (const ft of state.floatingTexts) {
    ft.y -= 1;
    ft.life--;
  }
  state.floatingTexts = state.floatingTexts.filter(ft => ft.life > 0);
  
  // Screen shake
  if (state.screenShake > 0) state.screenShake--;
}

// ==========================================
// RENDERING
// ==========================================
function drawBackground(level) {
  const bg = LEVELS[level] ? LEVELS[level].bg : 0;
  const colors = [
    ['#0a0a1a', '#12122e'],
    ['#0a1520', '#122840'],
    ['#1a0a1a', '#2e1230'],
  ];
  const [top, bottom] = colors[bg] || colors[0];
  
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Stars
  for (const star of state.stars) {
    star.twinkle += star.speed;
    const alpha = 0.3 + Math.sin(star.twinkle) * 0.3;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  
  // Background buildings/mountains
  ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
  for (let i = 0; i < 8; i++) {
    const x = i * 120 - (state.time * 0.2) % 120;
    const h = 60 + Math.sin(i * 2.5) * 40;
    ctx.fillRect(x, canvas.height - h - 80, 80, h);
    // Windows
    ctx.fillStyle = 'rgba(255, 200, 50, 0.1)';
    for (let wy = 0; wy < h - 20; wy += 20) {
      for (let wx = 10; wx < 70; wx += 20) {
        if (Math.random() > 0.7) ctx.fillRect(x + wx, canvas.height - h - 60 + wy, 8, 10);
      }
    }
    ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
  }
}

function drawTiles() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = state.tiles[r][c];
      const x = c * TILE;
      const y = r * TILE;
      
      if (tile === T.GROUND) {
        ctx.fillStyle = COLORS.ground;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = COLORS.groundTop;
        ctx.fillRect(x, y, TILE, 4);
        // Texture
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(x + 8, y + 8, 4, 4);
        ctx.fillRect(x + 20, y + 16, 4, 4);
      }
      
      if (tile === T.PLATFORM) {
        ctx.fillStyle = COLORS.platform;
        ctx.fillRect(x + 2, y, TILE - 4, 8);
        ctx.fillStyle = COLORS.platformTop;
        ctx.fillRect(x, y, TILE, 4);
      }
      
      if (tile === T.SPIKE) {
        ctx.fillStyle = COLORS.spike;
        ctx.beginPath();
        ctx.moveTo(x + 16, y + 4);
        ctx.lineTo(x + 28, y + 28);
        ctx.lineTo(x + 4, y + 28);
        ctx.closePath();
        ctx.fill();
      }
      
      if (tile === T.COIN) {
        drawCoin(x + 16, y + 16, state.time);
      }
      
      if (tile === T.SHURIKEN_PICKUP) {
        drawShuriken(x + 16, y + 16, state.time * 0.05);
        // Glow
        ctx.fillStyle = 'rgba(192, 192, 192, 0.1)';
        ctx.beginPath();
        ctx.arc(x + 16, y + 16, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      
      if (tile === T.PORTAL) {
        drawPortal(x + 16, y + 32, state.time);
      }
      
      if (tile === T.SPRING) {
        drawSpring(x + 16, y + TILE, false);
      }
      
      if (tile === T.HEART) {
        const pulse = 1 + Math.sin(state.time * 0.1) * 0.1;
        ctx.save();
        ctx.translate(x + 16, y + 16);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = COLORS.heart;
        ctx.beginPath();
        ctx.arc(-4, -2, 6, 0, Math.PI * 2);
        ctx.arc(4, -2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(10, 0);
        ctx.fill();
        ctx.restore();
      }
      
      if (tile === T.LAVA) {
        ctx.fillStyle = COLORS.lava;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = COLORS.lavaGlow;
        const wave = Math.sin(state.time * 0.1 + c * 0.5) * 3;
        ctx.fillRect(x, y + wave, TILE, 4);
      }
    }
  }
}

function drawHUD() {
  // Lives
  for (let i = 0; i < state.lives; i++) {
    ctx.fillStyle = COLORS.heart;
    const hx = 20 + i * 28;
    ctx.beginPath();
    ctx.arc(hx - 4, 22, 6, 0, Math.PI * 2);
    ctx.arc(hx + 4, 22, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 10, 24);
    ctx.lineTo(hx, 34);
    ctx.lineTo(hx + 10, 24);
    ctx.fill();
  }
  
  // Score
  ctx.fillStyle = COLORS.text;
  ctx.font = '14px "Press Start 2P"';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.score}`, canvas.width - 20, 30);
  
  // Coins
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.coin;
  ctx.fillText(`●${state.coins}`, 20, 55);
  
  // Shurikens
  ctx.fillStyle = COLORS.shuriken;
  ctx.fillText(`★${state.shurikens}`, 120, 55);
  
  // Level name
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.font = '10px "Press Start 2P"';
  ctx.fillText(LEVELS[state.level].name, canvas.width / 2, 20);
}

function drawTitleScreen() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0a0a1a');
  grad.addColorStop(1, '#1a0a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Stars
  for (const star of state.stars) {
    star.twinkle += star.speed;
    const alpha = 0.3 + Math.sin(star.twinkle) * 0.3;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  
  // Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e94560';
  ctx.font = '32px "Press Start 2P"';
  ctx.fillText('SHADOW', canvas.width / 2, canvas.height / 2 - 60);
  ctx.fillText('BLADE', canvas.width / 2, canvas.height / 2 - 20);
  
  // Subtitle
  ctx.fillStyle = '#888';
  ctx.font = '12px "Press Start 2P"';
  ctx.fillText('A Ninja Platformer', canvas.width / 2, canvas.height / 2 + 20);
  
  // Controls
  const blink = Math.sin(state.time * 0.08) > 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = '14px "Press Start 2P"';
    ctx.fillText('PRESS SPACE TO START', canvas.width / 2, canvas.height / 2 + 80);
  }
  
  // Controls info
  ctx.fillStyle = '#555';
  ctx.font = '9px "Press Start 2P"';
  ctx.fillText('ARROWS/WASD: Move & Jump', canvas.width / 2, canvas.height / 2 + 130);
  ctx.fillText('Z: Sword  X: Shuriken', canvas.width / 2, canvas.height / 2 + 150);
  ctx.fillText('Wall-jump: Jump toward walls!', canvas.width / 2, canvas.height / 2 + 170);
  
  // Credit
  ctx.fillStyle = '#333';
  ctx.font = '8px "Press Start 2P"';
  ctx.fillText('Built by Kestrelune 🪶', canvas.width / 2, canvas.height - 20);
}

function drawLevelIntro() {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e94560';
  ctx.font = '14px "Press Start 2P"';
  ctx.fillText(`Level ${state.level + 1}`, canvas.width / 2, canvas.height / 2 - 30);
  
  ctx.fillStyle = '#fff';
  ctx.font = '20px "Press Start 2P"';
  ctx.fillText(LEVELS[state.level].name, canvas.width / 2, canvas.height / 2 + 10);
  
  const alpha = Math.max(0, (state.introTimer - 60) / 60);
  ctx.fillStyle = `rgba(255,255,255,${alpha * 0.5})`;
  ctx.font = '10px "Press Start 2P"';
  ctx.fillText('Get Ready...', canvas.width / 2, canvas.height / 2 + 50);
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(10, 0, 0, 0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e94560';
  ctx.font = '28px "Press Start 2P"';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
  
  ctx.fillStyle = '#888';
  ctx.font = '14px "Press Start 2P"';
  ctx.fillText(`Score: ${state.score}`, canvas.width / 2, canvas.height / 2 + 20);
  
  const blink = Math.sin(state.time * 0.08) > 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText('PRESS SPACE', canvas.width / 2, canvas.height / 2 + 70);
  }
}

function drawWinScreen() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0a1a0a');
  grad.addColorStop(1, '#0a2e1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.textAlign = 'center';
  ctx.fillStyle = '#00ffaa';
  ctx.font = '24px "Press Start 2P"';
  ctx.fillText('VICTORY!', canvas.width / 2, canvas.height / 2 - 50);
  
  ctx.fillStyle = '#fff';
  ctx.font = '14px "Press Start 2P"';
  ctx.fillText(`Final Score: ${state.score}`, canvas.width / 2, canvas.height / 2);
  ctx.fillText(`Coins: ${state.coins}`, canvas.width / 2, canvas.height / 2 + 30);
  
  ctx.fillStyle = '#888';
  ctx.font = '10px "Press Start 2P"';
  ctx.fillText('You are the Shadow Blade!', canvas.width / 2, canvas.height / 2 + 70);
  
  const blink = Math.sin(state.time * 0.08) > 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = '12px "Press Start 2P"';
    ctx.fillText('PRESS SPACE', canvas.width / 2, canvas.height / 2 + 110);
  }
}

function draw() {
  ctx.save();
  
  // Screen shake
  if (state.screenShake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * state.screenShake * 2,
      (Math.random() - 0.5) * state.screenShake * 2
    );
  }
  
  if (state.screen === 'title') {
    drawTitleScreen();
    ctx.restore();
    return;
  }
  
  if (state.screen === 'levelIntro') {
    drawLevelIntro();
    ctx.restore();
    return;
  }
  
  if (state.screen === 'gameover') {
    drawGameOver();
    ctx.restore();
    return;
  }
  
  if (state.screen === 'win') {
    drawWinScreen();
    ctx.restore();
    return;
  }
  
  // Game screen
  drawBackground(state.level);
  drawTiles();
  
  // Projectiles
  for (const proj of state.projectiles) {
    drawShuriken(proj.x, proj.y, proj.angle);
  }
  
  // Enemies
  for (const enemy of state.enemies) {
    if (enemy.hit > 0) {
      ctx.globalAlpha = 0.5 + Math.sin(enemy.hit) * 0.5;
    }
    drawEnemy(enemy.x, enemy.y, 0, enemy.frame, enemy.hp);
    ctx.globalAlpha = 1;
  }
  
  // Player
  const p = state.player;
  if (p && !p.dead) {
    if (p.invincible > 0 && p.invincible % 4 < 2) {
      // Flash when invincible
    } else {
      drawNinja(p.x, p.y, p.facing, p.frame, p.attacking > 0, p.wallSliding, p.crouching);
    }
  }
  
  // Particles
  for (const part of state.particles) {
    const alpha = part.life / part.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = part.color;
    ctx.fillRect(part.x - part.size/2, part.y - part.size/2, part.size, part.size);
  }
  ctx.globalAlpha = 1;
  
  // Floating texts
  for (const ft of state.floatingTexts) {
    ctx.globalAlpha = ft.life / 40;
    ctx.fillStyle = ft.color;
    ctx.font = '12px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
  
  drawHUD();
  
  ctx.restore();
}

// ==========================================
// GAME LOOP
// ==========================================
generateStars();

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
