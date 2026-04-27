// raylib [textures] example - bunnymark
import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/textures/resources/')

const MAX_BUNNIES = 80000
const MAX_BATCH_ELEMENTS = 8192

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [textures] example - bunnymark')

const texBunny = rl.LoadTexture(join(RESOURCES, 'raybunny.png'))

// Bunnies array: each bunny has position, speed, color
const bunnies = []

let bunniesCount = 0
let paused = false

while (!rl.WindowShouldClose()) {
  // Update
  if (rl.IsMouseButtonDown(rl.MOUSE_BUTTON_LEFT)) {
    // Create more bunnies
    for (let i = 0; i < 100; i++) {
      if (bunniesCount < MAX_BUNNIES) {
        const pos = rl.GetMousePosition()
        bunnies[bunniesCount] = {
          position: { x: pos.x, y: pos.y },
          speed: { x: rl.GetRandomValue(-250, 250), y: rl.GetRandomValue(-250, 250) },
          color: { r: rl.GetRandomValue(50, 240), g: rl.GetRandomValue(80, 240), b: rl.GetRandomValue(100, 240), a: 255 }
        }
        bunniesCount++
      }
    }
  }

  if (rl.IsKeyPressed(rl.KEY_P)) paused = !paused

  if (!paused) {
    // Update bunnies
    for (let i = 0; i < bunniesCount; i++) {
      bunnies[i].position.x += bunnies[i].speed.x * rl.GetFrameTime()
      bunnies[i].position.y += bunnies[i].speed.y * rl.GetFrameTime()

      if ((bunnies[i].position.x + texBunny.width / 2) > rl.GetScreenWidth() ||
          (bunnies[i].position.x + texBunny.width / 2) < 0) bunnies[i].speed.x *= -1
      if ((bunnies[i].position.y + texBunny.height / 2) > rl.GetScreenHeight() ||
          (bunnies[i].position.y + texBunny.height / 2 - 40) < 0) bunnies[i].speed.y *= -1
    }
  }

  // Draw
  rl.BeginDrawing()

  rl.ClearBackground(rl.RAYWHITE)

  for (let i = 0; i < bunniesCount; i++) {
    rl.DrawTexture(texBunny, Math.floor(bunnies[i].position.x), Math.floor(bunnies[i].position.y), bunnies[i].color)
  }

  rl.DrawRectangle(0, 0, screenWidth, 40, rl.BLACK)
  rl.DrawText(rl.TextFormat('bunnies: %i', bunniesCount), 120, 10, 20, rl.GREEN)
  rl.DrawText(rl.TextFormat('batched draw calls: %i', 1 + Math.floor(bunniesCount / MAX_BATCH_ELEMENTS)), 320, 10, 20, rl.MAROON)

  rl.DrawFPS(10, 10)

  rl.EndDrawing()
}

// De-Initialization
rl.UnloadTexture(texBunny)

rl.CloseWindow()
