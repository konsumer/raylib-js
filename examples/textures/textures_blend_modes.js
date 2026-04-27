// raylib [textures] example - blend modes
import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/textures/resources/')

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [textures] example - blend modes')

// NOTE: Textures MUST be loaded after Window initialization (OpenGL context is required)
const bgImage = rl.LoadImage(join(RESOURCES, 'cyberpunk_street_background.png'))
const bgTexture = rl.LoadTextureFromImage(bgImage)

const fgImage = rl.LoadImage(join(RESOURCES, 'cyberpunk_street_foreground.png'))
const fgTexture = rl.LoadTextureFromImage(fgImage)

// Once image has been converted to texture and uploaded to VRAM, it can be unloaded from RAM
rl.UnloadImage(bgImage)
rl.UnloadImage(fgImage)

const blendCountMax = 4
let blendMode = 0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  if (rl.IsKeyPressed(rl.KEY_SPACE)) {
    if (blendMode >= (blendCountMax - 1)) blendMode = 0
    else blendMode++
  }

  // Draw
  rl.BeginDrawing()

  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawTexture(bgTexture, Math.floor(screenWidth / 2 - bgTexture.width / 2), Math.floor(screenHeight / 2 - bgTexture.height / 2), rl.WHITE)

  // Apply the blend mode and then draw the foreground texture
  rl.BeginBlendMode(blendMode)
  rl.DrawTexture(fgTexture, Math.floor(screenWidth / 2 - fgTexture.width / 2), Math.floor(screenHeight / 2 - fgTexture.height / 2), rl.WHITE)
  rl.EndBlendMode()

  // Draw the texts
  rl.DrawText('Press SPACE to change blend modes.', 310, 350, 10, rl.GRAY)

  if (blendMode === rl.BLEND_ALPHA) rl.DrawText('Current: BLEND_ALPHA', Math.floor(screenWidth / 2) - 60, 370, 10, rl.GRAY)
  else if (blendMode === rl.BLEND_ADDITIVE) rl.DrawText('Current: BLEND_ADDITIVE', Math.floor(screenWidth / 2) - 60, 370, 10, rl.GRAY)
  else if (blendMode === rl.BLEND_MULTIPLIED) rl.DrawText('Current: BLEND_MULTIPLIED', Math.floor(screenWidth / 2) - 60, 370, 10, rl.GRAY)
  else if (blendMode === rl.BLEND_ADD_COLORS) rl.DrawText('Current: BLEND_ADD_COLORS', Math.floor(screenWidth / 2) - 60, 370, 10, rl.GRAY)

  rl.DrawText('(c) Cyberpunk Street Environment by Luis Zuno (@ansimuz)', screenWidth - 330, screenHeight - 20, 10, rl.GRAY)

  rl.EndDrawing()
}

// De-Initialization
rl.UnloadTexture(fgTexture)
rl.UnloadTexture(bgTexture)

rl.CloseWindow()
