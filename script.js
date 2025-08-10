// Pong game implementation with score card and slower ball speed

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const BALL_RADIUS = 10;
const PLAYER_X = 30;
const AI_X = canvas.width - 30 - PADDLE_WIDTH;
const PADDLE_COLOR = "#fff";
const BALL_COLOR = "#fd0";

// Game state
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  vx: 3 * (Math.random() > 0.5 ? 1 : -1), // Slower initial speed
  vy: 2 * (Math.random() > 0.5 ? 1 : -1), // Slower initial speed
  speed: 4, // Not used directly, but can be referenced for future scaling
};
let playerScore = 0;
let aiScore = 0;
let animationId = null;

// Mouse control for player paddle
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  playerY = mouseY - PADDLE_HEIGHT / 2;
  // Clamp paddle within canvas
  playerY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, playerY));
});

// Draw everything
function draw() {
  // Clear
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw midline
  ctx.save();
  ctx.strokeStyle = "#555";
  ctx.setLineDash([16, 16]);
  ctx.beginPath();
  ctx.moveTo(canvas.width/2, 0);
  ctx.lineTo(canvas.width/2, canvas.height);
  ctx.stroke();
  ctx.restore();

  // Draw paddles
  ctx.fillStyle = PADDLE_COLOR;
  ctx.fillRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT);
  ctx.fillRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

  // Draw ball
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI*2);
  ctx.fillStyle = BALL_COLOR;
  ctx.fill();

  // Draw scorecard
  ctx.font = "32px Arial";
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.fillText(`${playerScore}`, canvas.width/4, 50);
  ctx.fillText(`${aiScore}`, 3*canvas.width/4, 50);
}

// Update game state
function update() {
  // Move ball
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Top and bottom wall collision
  if (ball.y - BALL_RADIUS < 0) {
    ball.y = BALL_RADIUS;
    ball.vy *= -1;
  }
  if (ball.y + BALL_RADIUS > canvas.height) {
    ball.y = canvas.height - BALL_RADIUS;
    ball.vy *= -1;
  }

  // Paddle collisions
  // Left paddle
  if (
    ball.x - BALL_RADIUS < PLAYER_X + PADDLE_WIDTH &&
    ball.y > playerY &&
    ball.y < playerY + PADDLE_HEIGHT &&
    ball.x > PLAYER_X
  ) {
    ball.x = PLAYER_X + PADDLE_WIDTH + BALL_RADIUS;
    ball.vx *= -1.08;
    ball.vy += (ball.y - (playerY + PADDLE_HEIGHT / 2)) * 0.2;
    // Clamp speed so it doesn't get too fast over time
    ball.vx = Math.max(Math.min(ball.vx, 7), -7);
    ball.vy = Math.max(Math.min(ball.vy, 7), -7);
  }
  // Right paddle (AI)
  if (
    ball.x + BALL_RADIUS > AI_X &&
    ball.y > aiY &&
    ball.y < aiY + PADDLE_HEIGHT &&
    ball.x < AI_X + PADDLE_WIDTH
  ) {
    ball.x = AI_X - BALL_RADIUS;
    ball.vx *= -1.08;
    ball.vy += (ball.y - (aiY + PADDLE_HEIGHT / 2)) * 0.2;
    // Clamp speed so it doesn't get too fast over time
    ball.vx = Math.max(Math.min(ball.vx, 7), -7);
    ball.vy = Math.max(Math.min(ball.vy, 7), -7);
  }

  // Score: Reset if out of bounds and update scores
  if (ball.x < 0) {
    aiScore++;
    resetBall(-1); // Ball moves toward player on reset
  }
  if (ball.x > canvas.width) {
    playerScore++;
    resetBall(1); // Ball moves toward AI on reset
  }

  // Move AI paddle (simple AI: follow ball.y, with speed limit)
  const aiCenter = aiY + PADDLE_HEIGHT / 2;
  if (aiCenter < ball.y - 14) {
    aiY += 5;
  } else if (aiCenter > ball.y + 14) {
    aiY -= 5;
  }
  // Clamp AI paddle
  aiY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, aiY));
}

// Reset ball to center; direction: 1 for right, -1 for left
function resetBall(direction = 1) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.vx = direction * (3 + Math.random() * 1.5); // Slower speed
  ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random());
}

// Main game loop
function gameLoop() {
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();