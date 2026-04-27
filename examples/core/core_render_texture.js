import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground, BeginTextureMode, EndTextureMode,
  DrawText, DrawCircleV, DrawRectangle, DrawTexturePro, DrawFPS,
  LoadRenderTexture,
  RAYWHITE, SKYBLUE, RED, MAROON, WHITE, BLACK,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - render texture')

const RTW = 300, RTH = 300
const target = LoadRenderTexture(RTW, RTH)
const ballPos = { x: RTW / 2, y: RTH / 2 }
const ballSpeed = { x: 5, y: 4 }
const ballRadius = 20
let rotation = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  ballPos.x += ballSpeed.x
  ballPos.y += ballSpeed.y
  if (ballPos.x >= RTW - ballRadius || ballPos.x <= ballRadius) ballSpeed.x *= -1
  if (ballPos.y >= RTH - ballRadius || ballPos.y <= ballRadius) ballSpeed.y *= -1
  rotation += 0.5

  BeginTextureMode(target)
  ClearBackground(SKYBLUE)
  DrawRectangle(0, 0, 20, 20, RED)
  DrawCircleV(ballPos, ballRadius, MAROON)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexturePro(
    target.texture,
    { x: 0, y: 0, width: target.texture.width, height: -target.texture.height },
    { x: screenWidth / 2, y: screenHeight / 2, width: target.texture.width, height: target.texture.height },
    { x: target.texture.width / 2, y: target.texture.height / 2 },
    rotation, WHITE
  )
  DrawText('DRAWING BOUNCING BALL INSIDE RENDER TEXTURE!', 10, screenHeight - 40, 20, BLACK)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
