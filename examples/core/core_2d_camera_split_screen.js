import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode2D, EndMode2D,
  DrawText, DrawRectangle, DrawRectangleRec, DrawTextureRec, DrawLineV,
  LoadRenderTexture, UnloadRenderTexture,
  GetScreenWidth, GetScreenHeight,
  IsKeyDown, Fade, TextFormat,
  RAYWHITE, BLACK, LIGHTGRAY, RED, BLUE, MAROON, DARKBLUE, WHITE,
  KEY_W, KEY_S, KEY_A, KEY_D, KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT,
} from '../../lib/index.js'

const PLAYER_SIZE = 40
const screenWidth = 800
const screenHeight = 440
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 2d camera split screen')

const player1 = { x: 200, y: 200, width: PLAYER_SIZE, height: PLAYER_SIZE }
const player2 = { x: 250, y: 200, width: PLAYER_SIZE, height: PLAYER_SIZE }

const camera1 = { target: { x: player1.x, y: player1.y }, offset: { x: 200, y: 200 }, rotation: 0, zoom: 1 }
const camera2 = { target: { x: player2.x, y: player2.y }, offset: { x: 200, y: 200 }, rotation: 0, zoom: 1 }

const screenCamera1 = LoadRenderTexture(screenWidth / 2, screenHeight)
const screenCamera2 = LoadRenderTexture(screenWidth / 2, screenHeight)
const splitScreenRect = { x: 0, y: 0, width: screenCamera1.texture.width, height: -screenCamera1.texture.height }

const colsX = Math.ceil(screenWidth / PLAYER_SIZE) + 1
const rowsY = Math.ceil(screenHeight / PLAYER_SIZE) + 1

SetTargetFPS(60)

function drawScene() {
  for (let i = 0; i < colsX; i++) DrawLineV({ x: PLAYER_SIZE * i, y: 0 }, { x: PLAYER_SIZE * i, y: screenHeight }, LIGHTGRAY)
  for (let i = 0; i < rowsY; i++) DrawLineV({ x: 0, y: PLAYER_SIZE * i }, { x: screenWidth, y: PLAYER_SIZE * i }, LIGHTGRAY)
  for (let i = 0; i < colsX - 1; i++) {
    for (let j = 0; j < rowsY - 1; j++) {
      DrawText(TextFormat('[%i,%i]', i, j), 10 + PLAYER_SIZE * i, 15 + PLAYER_SIZE * j, 10, LIGHTGRAY)
    }
  }
  DrawRectangleRec(player1, RED)
  DrawRectangleRec(player2, BLUE)
}

while (!WindowShouldClose()) {
  if (IsKeyDown(KEY_S)) player1.y += 3
  else if (IsKeyDown(KEY_W)) player1.y -= 3
  if (IsKeyDown(KEY_D)) player1.x += 3
  else if (IsKeyDown(KEY_A)) player1.x -= 3

  if (IsKeyDown(KEY_DOWN)) player2.y += 3
  else if (IsKeyDown(KEY_UP)) player2.y -= 3
  if (IsKeyDown(KEY_RIGHT)) player2.x += 3
  else if (IsKeyDown(KEY_LEFT)) player2.x -= 3

  camera1.target = { x: player1.x, y: player1.y }
  camera2.target = { x: player2.x, y: player2.y }

  BeginTextureMode(screenCamera1)
  ClearBackground(RAYWHITE)
  BeginMode2D(camera1)
  drawScene()
  EndMode2D()
  DrawRectangle(0, 0, GetScreenWidth() / 2, 30, Fade(RAYWHITE, 0.6))
  DrawText('PLAYER1: W/S/A/D to move', 10, 10, 10, MAROON)
  EndTextureMode()

  BeginTextureMode(screenCamera2)
  ClearBackground(RAYWHITE)
  BeginMode2D(camera2)
  drawScene()
  EndMode2D()
  DrawRectangle(0, 0, GetScreenWidth() / 2, 30, Fade(RAYWHITE, 0.6))
  DrawText('PLAYER2: UP/DOWN/LEFT/RIGHT to move', 10, 10, 10, DARKBLUE)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTextureRec(screenCamera1.texture, splitScreenRect, { x: 0, y: 0 }, WHITE)
  DrawTextureRec(screenCamera2.texture, splitScreenRect, { x: screenWidth / 2, y: 0 }, WHITE)
  DrawRectangle(GetScreenWidth() / 2 - 2, 0, 4, GetScreenHeight(), LIGHTGRAY)
  EndDrawing()
}

UnloadRenderTexture(screenCamera1)
UnloadRenderTexture(screenCamera2)
CloseWindow()
