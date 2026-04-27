// raylib [text] example - format text
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [text] example - format text')

let score = 100020
let hiscore = 200450
let lives = 5

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawText(rl.TextFormat('Score: %08i', score), 200, 80, 20, rl.RED)
  rl.DrawText(rl.TextFormat('HiScore: %08i', hiscore), 200, 120, 20, rl.GREEN)
  rl.DrawText(rl.TextFormat('Lives: %02i', lives), 200, 160, 40, rl.BLUE)
  rl.DrawText(rl.TextFormat('Elapsed Time: %02.02f ms', rl.GetFrameTime() * 1000), 200, 220, 20, rl.BLACK)

  rl.EndDrawing()
}

rl.CloseWindow()
