import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawTextureRec, DrawRectangleLines, DrawRectangle,
  LoadTexture, UnloadTexture,
  IsKeyPressed, TextFormat,
  RAYWHITE, WHITE, GRAY, DARKGRAY, LIME, RED, MAROON,
  KEY_RIGHT, KEY_LEFT,
} from '../../lib/index.js'

const MAX_FRAME_SPEED = 15
const MIN_FRAME_SPEED = 1
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - sprite animation')

const scarfy = LoadTexture('resources/scarfy.png')
const position = { x: 350, y: 280 }
const frameRec = { x: 0, y: 0, width: scarfy.width / 6, height: scarfy.height }
let currentFrame = 0
let framesCounter = 0
let framesSpeed = 8

SetTargetFPS(60)

while (!WindowShouldClose()) {
  framesCounter++
  if (framesCounter >= 60 / framesSpeed) {
    framesCounter = 0
    currentFrame = (currentFrame + 1) % 6
    frameRec.x = currentFrame * scarfy.width / 6
  }

  if (IsKeyPressed(KEY_RIGHT)) framesSpeed++
  else if (IsKeyPressed(KEY_LEFT)) framesSpeed--
  if (framesSpeed > MAX_FRAME_SPEED) framesSpeed = MAX_FRAME_SPEED
  if (framesSpeed < MIN_FRAME_SPEED) framesSpeed = MIN_FRAME_SPEED

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexture(scarfy, 15, 40, WHITE)
  DrawRectangleLines(15, 40, scarfy.width, scarfy.height, LIME)
  DrawRectangleLines(15 + frameRec.x | 0, 40 + frameRec.y | 0, frameRec.width | 0, frameRec.height | 0, RED)
  DrawText('FRAME SPEED: ', 165, 210, 10, DARKGRAY)
  DrawText(TextFormat('%02i FPS', framesSpeed), 575, 210, 10, DARKGRAY)
  DrawText('PRESS RIGHT/LEFT KEYS to CHANGE SPEED!', 290, 240, 10, DARKGRAY)
  for (let i = 0; i < MAX_FRAME_SPEED; i++) {
    if (i < framesSpeed) DrawRectangle(250 + 21 * i, 205, 20, 20, RED)
    DrawRectangleLines(250 + 21 * i, 205, 20, 20, MAROON)
  }
  DrawTextureRec(scarfy, frameRec, position, WHITE)
  DrawText('(c) Scarfy sprite by Eiden Marsal', screenWidth - 200, screenHeight - 20, 10, GRAY)
  EndDrawing()
}

UnloadTexture(scarfy)
CloseWindow()
