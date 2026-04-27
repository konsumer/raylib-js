// raylib [text] example - writing anim
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [text] example - writing anim')

const message = 'This sample illustrates a text writing\nanimation effect! Check it out! ;)'

let framesCounter = 0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  if (rl.IsKeyDown(rl.KEY_SPACE)) framesCounter += 8
  else framesCounter++

  if (rl.IsKeyPressed(rl.KEY_ENTER)) framesCounter = 0

  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawText(rl.TextSubtext(message, 0, Math.floor(framesCounter / 10)), 210, 160, 20, rl.MAROON)
  rl.DrawText('PRESS [ENTER] to RESTART!', 240, 260, 20, rl.LIGHTGRAY)
  rl.DrawText('HOLD [SPACE] to SPEED UP!', 239, 300, 20, rl.LIGHTGRAY)

  rl.EndDrawing()
}

rl.CloseWindow()
