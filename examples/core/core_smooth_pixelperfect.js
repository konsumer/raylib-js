import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode2D, EndMode2D,
  DrawText, DrawTexturePro, DrawRectanglePro, DrawFPS,
  LoadRenderTexture, UnloadRenderTexture,
  GetScreenWidth, GetTime, GetFrameTime,
  TextFormat,
  RAYWHITE, RED, BLUE, BLACK, WHITE, DARKBLUE, DARKGREEN,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
const virtualScreenWidth = 160
const virtualScreenHeight = 90
const virtualRatio = screenWidth / virtualScreenWidth

InitWindow(screenWidth, screenHeight, 'raylib [core] example - smooth pixelperfect')

const worldSpaceCamera = { offset: { x: 0, y: 0 }, target: { x: 0, y: 0 }, rotation: 0, zoom: 1 }
const screenSpaceCamera = { offset: { x: 0, y: 0 }, target: { x: 0, y: 0 }, rotation: 0, zoom: 1 }

const target = LoadRenderTexture(virtualScreenWidth, virtualScreenHeight)

const rec01 = { x: 70, y: 35, width: 20, height: 20 }
const rec02 = { x: 90, y: 55, width: 30, height: 10 }
const rec03 = { x: 80, y: 65, width: 15, height: 25 }

const sourceRec = { x: 0, y: 0, width: target.texture.width, height: -target.texture.height }
const destRec = { x: -virtualRatio, y: -virtualRatio, width: screenWidth + virtualRatio * 2, height: screenHeight + virtualRatio * 2 }
const origin = { x: 0, y: 0 }

let rotation = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  rotation += 60 * GetFrameTime()

  const cameraX = Math.sin(GetTime()) * 50 - 10
  const cameraY = Math.cos(GetTime()) * 30

  screenSpaceCamera.target = { x: cameraX, y: cameraY }

  worldSpaceCamera.target.x = Math.trunc(screenSpaceCamera.target.x)
  screenSpaceCamera.target.x -= worldSpaceCamera.target.x
  screenSpaceCamera.target.x *= virtualRatio

  worldSpaceCamera.target.y = Math.trunc(screenSpaceCamera.target.y)
  screenSpaceCamera.target.y -= worldSpaceCamera.target.y
  screenSpaceCamera.target.y *= virtualRatio

  BeginTextureMode(target)
  ClearBackground(RAYWHITE)
  BeginMode2D(worldSpaceCamera)
  DrawRectanglePro(rec01, origin, rotation, BLACK)
  DrawRectanglePro(rec02, origin, -rotation, RED)
  DrawRectanglePro(rec03, origin, rotation + 45, BLUE)
  EndMode2D()
  EndTextureMode()

  BeginDrawing()
  ClearBackground(RED)
  BeginMode2D(screenSpaceCamera)
  DrawTexturePro(target.texture, sourceRec, destRec, origin, 0, WHITE)
  EndMode2D()
  DrawText(TextFormat('Screen resolution: %ix%i', screenWidth, screenHeight), 10, 10, 20, DARKBLUE)
  DrawText(TextFormat('World resolution: %ix%i', virtualScreenWidth, virtualScreenHeight), 10, 40, 20, DARKGREEN)
  DrawFPS(GetScreenWidth() - 95, 10)
  EndDrawing()
}

UnloadRenderTexture(target)
CloseWindow()
