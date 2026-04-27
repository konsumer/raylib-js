// raylib [shapes] example - bouncing ball
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.SetConfigFlags(rl.FLAG_MSAA_4X_HINT)
rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - bouncing ball')

let ballPosition = { x: rl.GetScreenWidth() / 2.0, y: rl.GetScreenHeight() / 2.0 }
let ballSpeed = { x: 5.0, y: 4.0 }
const ballRadius = 20
const gravity = 0.2

let useGravity = true
let pause = false
let framesCounter = 0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  if (rl.IsKeyPressed(rl.KEY_G)) useGravity = !useGravity
  if (rl.IsKeyPressed(rl.KEY_SPACE)) pause = !pause

  if (!pause) {
    ballPosition.x += ballSpeed.x
    ballPosition.y += ballSpeed.y

    if (useGravity) ballSpeed.y += gravity

    if ((ballPosition.x >= (rl.GetScreenWidth() - ballRadius)) || (ballPosition.x <= ballRadius)) ballSpeed.x *= -1.0
    if ((ballPosition.y >= (rl.GetScreenHeight() - ballRadius)) || (ballPosition.y <= ballRadius)) ballSpeed.y *= -0.95
  } else {
    framesCounter++
  }

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawCircleV(ballPosition, ballRadius, rl.MAROON)
  rl.DrawText('PRESS SPACE to PAUSE BALL MOVEMENT', 10, rl.GetScreenHeight() - 25, 20, rl.LIGHTGRAY)

  if (useGravity) rl.DrawText('GRAVITY: ON (Press G to disable)', 10, rl.GetScreenHeight() - 50, 20, rl.DARKGREEN)
  else rl.DrawText('GRAVITY: OFF (Press G to enable)', 10, rl.GetScreenHeight() - 50, 20, rl.RED)

  if (pause && (Math.floor(framesCounter / 30) % 2)) rl.DrawText('PAUSED', 350, 200, 30, rl.GRAY)

  rl.DrawFPS(10, 10)

  rl.EndDrawing()
}

rl.CloseWindow()
