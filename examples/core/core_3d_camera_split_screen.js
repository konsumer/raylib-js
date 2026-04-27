import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode3D, EndMode3D,
  DrawText, DrawRectangle, DrawTextureRec, DrawPlane, DrawCube, Fade,
  LoadRenderTexture, UnloadRenderTexture,
  GetScreenWidth, GetScreenHeight, GetFrameTime,
  IsKeyDown,
  SKYBLUE, BEIGE, LIME, BROWN, RED, BLUE, BLACK, LIGHTGRAY, RAYWHITE, WHITE, MAROON, DARKBLUE,
  CAMERA_PERSPECTIVE,
  KEY_W, KEY_S, KEY_UP, KEY_DOWN,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d camera split screen')

const cam1 = { position: { x: 0, y: 1, z: -3 }, target: { x: 0, y: 1, z: 0 }, up: { x: 0, y: 1, z: 0 }, fovy: 45, projection: CAMERA_PERSPECTIVE }
const cam2 = { position: { x: -3, y: 3, z: 0 }, target: { x: 0, y: 3, z: 0 }, up: { x: 0, y: 1, z: 0 }, fovy: 45, projection: CAMERA_PERSPECTIVE }

const screen1 = LoadRenderTexture(screenWidth / 2, screenHeight)
const screen2 = LoadRenderTexture(screenWidth / 2, screenHeight)
const splitRect = { x: 0, y: 0, width: screen1.texture.width, height: -screen1.texture.height }

const count = 5, spacing = 4

function drawScene() {
  DrawPlane({ x: 0, y: 0, z: 0 }, { x: 50, y: 50 }, BEIGE)
  for (let x = -count * spacing; x <= count * spacing; x += spacing) {
    for (let z = -count * spacing; z <= count * spacing; z += spacing) {
      DrawCube({ x, y: 1.5, z }, 1, 1, 1, LIME)
      DrawCube({ x, y: 0.5, z }, 0.25, 1, 0.25, BROWN)
    }
  }
  DrawCube(cam1.position, 1, 1, 1, RED)
  DrawCube(cam2.position, 1, 1, 1, BLUE)
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const dt = GetFrameTime() * 10
  if (IsKeyDown(KEY_W)) { cam1.position.z += dt; cam1.target.z += dt }
  else if (IsKeyDown(KEY_S)) { cam1.position.z -= dt; cam1.target.z -= dt }
  if (IsKeyDown(KEY_UP)) { cam2.position.x += dt; cam2.target.x += dt }
  else if (IsKeyDown(KEY_DOWN)) { cam2.position.x -= dt; cam2.target.x -= dt }

  BeginTextureMode(screen1)
  ClearBackground(SKYBLUE)
  BeginMode3D(cam1)
  drawScene()
  EndMode3D()
  DrawRectangle(0, 0, GetScreenWidth() / 2, 40, Fade(RAYWHITE, 0.8))
  DrawText('PLAYER1: W/S to move', 10, 10, 20, MAROON)
  EndTextureMode()

  BeginTextureMode(screen2)
  ClearBackground(SKYBLUE)
  BeginMode3D(cam2)
  drawScene()
  EndMode3D()
  DrawRectangle(0, 0, GetScreenWidth() / 2, 40, Fade(RAYWHITE, 0.8))
  DrawText('PLAYER2: UP/DOWN to move', 10, 10, 20, DARKBLUE)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTextureRec(screen1.texture, splitRect, { x: 0, y: 0 }, WHITE)
  DrawTextureRec(screen2.texture, splitRect, { x: screenWidth / 2, y: 0 }, WHITE)
  DrawRectangle(GetScreenWidth() / 2 - 2, 0, 4, GetScreenHeight(), LIGHTGRAY)
  EndDrawing()
}

UnloadRenderTexture(screen1)
UnloadRenderTexture(screen2)
CloseWindow()
