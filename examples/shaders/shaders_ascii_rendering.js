// raylib [shaders] example - ascii rendering
// Ported from C to JavaScript for raylib-js

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/shaders/resources/')

const GLSL_VERSION = 330

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [shaders] example - ascii rendering')

// Texture to test static drawing
let fudesumi = rl.LoadTexture(join(RESOURCES, 'fudesumi.png'))
// Texture to test moving drawing
let raysan = rl.LoadTexture(join(RESOURCES, 'raysan.png'))

// Load shader to be used on postprocessing
let shader = rl.LoadShader(0, join(RESOURCES, `shaders/glsl${GLSL_VERSION}/ascii.fs`))

// These locations are used to send data to the GPU
let resolutionLoc = rl.GetShaderLocation(shader, 'resolution')
let fontSizeLoc = rl.GetShaderLocation(shader, 'fontSize')

// Set the character size for the ASCII effect
let fontSize = 9.0

// NOTE: SetShaderValue not supported (takes void*) - shader uniforms cannot be set from JS
// SetShaderValue(shader, resolutionLoc, resolution, SHADER_UNIFORM_VEC2)

let circlePos = { x: 40.0, y: screenHeight * 0.5 }
let circleSpeed = 1.0

// RenderTexture to apply the postprocessing later
let target = rl.LoadRenderTexture(screenWidth, screenHeight)

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  circlePos.x += circleSpeed
  if ((circlePos.x > 200.0) || (circlePos.x < 40.0)) circleSpeed *= -1

  if (rl.IsKeyPressed(rl.KEY_LEFT) && (fontSize > 9.0)) fontSize -= 1
  if (rl.IsKeyPressed(rl.KEY_RIGHT) && (fontSize < 15.0)) fontSize += 1

  // NOTE: SetShaderValue not supported (takes void*) - shader uniforms cannot be set from JS
  // SetShaderValue(shader, fontSizeLoc, &fontSize, SHADER_UNIFORM_FLOAT)

  // Draw
  rl.BeginTextureMode(target)
    rl.ClearBackground(rl.WHITE)
    rl.DrawTexture(fudesumi, 500, -30, rl.WHITE)
    rl.DrawTextureV(raysan, circlePos, rl.WHITE)
  rl.EndTextureMode()

  rl.BeginDrawing()
    rl.ClearBackground(rl.RAYWHITE)

    rl.BeginShaderMode(shader)
      rl.DrawTextureRec(target.texture,
        { x: 0, y: 0, width: target.texture.width, height: -target.texture.height },
        { x: 0, y: 0 }, rl.WHITE)
    rl.EndShaderMode()

    rl.DrawRectangle(0, 0, screenWidth, 40, rl.BLACK)
    rl.DrawText(rl.TextFormat('Ascii effect - FontSize:%2.0f - [Left] -1 [Right] +1 ', fontSize), 120, 10, 20, rl.LIGHTGRAY)
    rl.DrawFPS(10, 10)
  rl.EndDrawing()
}

// De-Initialization
rl.UnloadRenderTexture(target)
rl.UnloadShader(shader)
rl.UnloadTexture(fudesumi)
rl.UnloadTexture(raysan)

rl.CloseWindow()
