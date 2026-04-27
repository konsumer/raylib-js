// raylib [shapes] example - ball physics
import * as rl from '../../lib/index.js'

const MAX_BALLS = 5000

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - ball physics')

// Ball array
const balls = Array.from({ length: MAX_BALLS }, () => ({
  position: { x: 0, y: 0 },
  speed: { x: 0, y: 0 },
  prevPosition: { x: 0, y: 0 },
  radius: 0,
  friction: 0,
  elasticity: 0,
  color: { r: 0, g: 0, b: 0, a: 255 },
  grabbed: false
}))

// Init first ball
balls[0] = {
  position: { x: rl.GetScreenWidth() / 2.0, y: rl.GetScreenHeight() / 2.0 },
  speed: { x: 200, y: 200 },
  prevPosition: { x: 0, y: 0 },
  radius: 40,
  friction: 0.99,
  elasticity: 0.9,
  color: rl.BLUE,
  grabbed: false
}

let ballCount = 1
let grabbedBallIndex = -1   // Index of grabbed ball, -1 = none
let pressOffset = { x: 0, y: 0 }
let gravity = 100

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  const delta = rl.GetFrameTime()
  const mousePos = rl.GetMousePosition()

  // Check if a ball was grabbed
  if (rl.IsMouseButtonPressed(rl.MOUSE_BUTTON_LEFT)) {
    for (let i = ballCount - 1; i >= 0; i--) {
      const ball = balls[i]
      pressOffset.x = mousePos.x - ball.position.x
      pressOffset.y = mousePos.y - ball.position.y
      if (Math.hypot(pressOffset.x, pressOffset.y) <= ball.radius) {
        ball.grabbed = true
        grabbedBallIndex = i
        break
      }
    }
  }

  // Release grabbed ball
  if (rl.IsMouseButtonReleased(rl.MOUSE_BUTTON_LEFT)) {
    if (grabbedBallIndex >= 0) {
      balls[grabbedBallIndex].grabbed = false
      grabbedBallIndex = -1
    }
  }

  // Create a new ball
  if (rl.IsMouseButtonPressed(rl.MOUSE_BUTTON_RIGHT) || (rl.IsKeyDown(rl.KEY_LEFT_CONTROL) && rl.IsMouseButtonDown(rl.MOUSE_BUTTON_RIGHT))) {
    if (ballCount < MAX_BALLS) {
      balls[ballCount++] = {
        position: { x: mousePos.x, y: mousePos.y },
        speed: { x: rl.GetRandomValue(-300, 300), y: rl.GetRandomValue(-300, 300) },
        prevPosition: { x: 0, y: 0 },
        radius: 20.0 + rl.GetRandomValue(0, 30),
        friction: 0.99,
        elasticity: 0.9,
        color: { r: rl.GetRandomValue(0, 255), g: rl.GetRandomValue(0, 255), b: rl.GetRandomValue(0, 255), a: 255 },
        grabbed: false
      }
    }
  }

  // Shake balls
  if (rl.IsMouseButtonPressed(rl.MOUSE_BUTTON_MIDDLE)) {
    for (let i = 0; i < ballCount; i++) {
      if (!balls[i].grabbed) {
        balls[i].speed = { x: rl.GetRandomValue(-2000, 2000), y: rl.GetRandomValue(-2000, 2000) }
      }
    }
  }

  // Change gravity
  gravity += rl.GetMouseWheelMove() * 5

  // Update each ball
  for (let i = 0; i < ballCount; i++) {
    const ball = balls[i]
    if (!ball.grabbed) {
      ball.position.x += ball.speed.x * delta
      ball.position.y += ball.speed.y * delta

      if ((ball.position.x + ball.radius) >= screenWidth) {
        ball.position.x = screenWidth - ball.radius
        ball.speed.x = -ball.speed.x * ball.elasticity
      } else if ((ball.position.x - ball.radius) <= 0) {
        ball.position.x = ball.radius
        ball.speed.x = -ball.speed.x * ball.elasticity
      }

      if ((ball.position.y + ball.radius) >= screenHeight) {
        ball.position.y = screenHeight - ball.radius
        ball.speed.y = -ball.speed.y * ball.elasticity
      } else if ((ball.position.y - ball.radius) <= 0) {
        ball.position.y = ball.radius
        ball.speed.y = -ball.speed.y * ball.elasticity
      }

      ball.speed.x = ball.speed.x * ball.friction
      ball.speed.y = ball.speed.y * ball.friction + gravity
    } else {
      ball.position.x = mousePos.x - pressOffset.x
      ball.position.y = mousePos.y - pressOffset.y
      ball.speed.x = (ball.position.x - ball.prevPosition.x) / delta
      ball.speed.y = (ball.position.y - ball.prevPosition.y) / delta
      ball.prevPosition = { x: ball.position.x, y: ball.position.y }
    }
  }

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  for (let i = 0; i < ballCount; i++) {
    rl.DrawCircleV(balls[i].position, balls[i].radius, balls[i].color)
    rl.DrawCircleLinesV(balls[i].position, balls[i].radius, rl.BLACK)
  }

  rl.DrawText('grab a ball by pressing with the mouse and throw it by releasing', 10, 10, 10, rl.DARKGRAY)
  rl.DrawText('right click to create new balls (keep left control pressed to create a lot)', 10, 30, 10, rl.DARKGRAY)
  rl.DrawText('use mouse wheel to change gravity', 10, 50, 10, rl.DARKGRAY)
  rl.DrawText('middle click to shake', 10, 70, 10, rl.DARKGRAY)
  rl.DrawText(rl.TextFormat('BALL COUNT: %d', ballCount), 10, rl.GetScreenHeight() - 70, 20, rl.BLACK)
  rl.DrawText(rl.TextFormat('GRAVITY: %.2f', gravity), 10, rl.GetScreenHeight() - 40, 20, rl.BLACK)

  rl.EndDrawing()
}

rl.CloseWindow()
