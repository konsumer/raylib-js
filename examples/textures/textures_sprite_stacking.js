import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetFrameTime,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexturePro, TextFormat,
  LoadTexture, UnloadTexture,
  GetMouseWheelMove, IsKeyDown, Clamp,
  RAYWHITE, DARKGRAY, WHITE,
  KEY_LEFT, KEY_RIGHT, KEY_A, KEY_D,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - sprite stacking')

const booth = LoadTexture('resources/booth.png')

let stackScale = 3.0
let stackSpacing = 2.0
const stackCount = 122
let rotationSpeed = 30.0
let rotation = 0.0
const speedChange = 0.25

SetTargetFPS(60)

while (!WindowShouldClose()) {
  stackSpacing = Clamp(stackSpacing + GetMouseWheelMove() * 0.1, 0, 5)

  if (IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_A)) rotationSpeed -= speedChange
  if (IsKeyDown(KEY_RIGHT) || IsKeyDown(KEY_D)) rotationSpeed += speedChange

  rotation += rotationSpeed * GetFrameTime()

  BeginDrawing()
  ClearBackground(RAYWHITE)

  const frameWidth = booth.width
  const frameHeight = booth.height / stackCount
  const scaledWidth = frameWidth * stackScale
  const scaledHeight = frameHeight * stackScale

  for (let i = stackCount - 1; i >= 0; i--) {
    const source = { x: 0, y: i * frameHeight, width: frameWidth, height: frameHeight }
    const dest = {
      x: screenWidth / 2,
      y: screenHeight / 2 + i * stackSpacing - stackSpacing * stackCount / 2,
      width: scaledWidth,
      height: scaledHeight,
    }
    const origin = { x: scaledWidth / 2, y: scaledHeight / 2 }
    DrawTexturePro(booth, source, dest, origin, rotation, WHITE)
  }

  DrawText('A/D to spin\nmouse wheel to change separation (aka \'angle\')', 10, 10, 20, DARKGRAY)
  DrawText(TextFormat('current spacing: %.01f', stackSpacing), 10, 50, 20, DARKGRAY)
  DrawText(TextFormat('current speed: %.02f', rotationSpeed), 10, 70, 20, DARKGRAY)
  DrawText('redbooth model (c) kluchek under cc 4.0', 10, 420, 20, DARKGRAY)

  EndDrawing()
}

UnloadTexture(booth)
CloseWindow()
