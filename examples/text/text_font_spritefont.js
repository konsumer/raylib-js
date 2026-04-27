// raylib [text] example - font spritefont
import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/text/resources/')

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [text] example - font spritefont')

const msg1 = 'THIS IS A custom SPRITE FONT...'
const msg2 = '...and this is ANOTHER CUSTOM font...'
const msg3 = '...and a THIRD one! GREAT! :D'

// NOTE: Textures/Fonts MUST be loaded after Window initialization (OpenGL context is required)
const font1 = rl.LoadFont(join(RESOURCES, 'custom_mecha.png'))
const font2 = rl.LoadFont(join(RESOURCES, 'custom_alagard.png'))
const font3 = rl.LoadFont(join(RESOURCES, 'custom_jupiter_crash.png'))

const fontPosition1 = {
  x: screenWidth / 2.0 - rl.MeasureTextEx(font1, msg1, font1.baseSize, -3).x / 2,
  y: screenHeight / 2.0 - font1.baseSize / 2.0 - 80.0
}

const fontPosition2 = {
  x: screenWidth / 2.0 - rl.MeasureTextEx(font2, msg2, font2.baseSize, -2.0).x / 2.0,
  y: screenHeight / 2.0 - font2.baseSize / 2.0 - 10.0
}

const fontPosition3 = {
  x: screenWidth / 2.0 - rl.MeasureTextEx(font3, msg3, font3.baseSize, 2.0).x / 2.0,
  y: screenHeight / 2.0 - font3.baseSize / 2.0 + 50.0
}

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawTextEx(font1, msg1, fontPosition1, font1.baseSize, -3, rl.WHITE)
  rl.DrawTextEx(font2, msg2, fontPosition2, font2.baseSize, -2, rl.WHITE)
  rl.DrawTextEx(font3, msg3, fontPosition3, font3.baseSize, 2, rl.WHITE)

  rl.EndDrawing()
}

rl.UnloadFont(font1)
rl.UnloadFont(font2)
rl.UnloadFont(font3)
rl.CloseWindow()
