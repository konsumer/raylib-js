import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawRectangle, DrawRectangleLines,
  LoadImageAnim, UnloadImage, ImageFromImage,
  LoadTextureFromImage, UnloadTexture,
  IsKeyPressed, TextFormat,
  RAYWHITE, LIGHTGRAY, DARKGRAY, GRAY, RED, MAROON,
  KEY_RIGHT, KEY_LEFT,
} from '../../lib/index.js'

const MAX_FRAME_DELAY = 20
const MIN_FRAME_DELAY = 1

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - gif player')

const animFrameCount = new Int32Array(1)
const imScarfyAnim = LoadImageAnim('resources/scarfy_run.gif', animFrameCount)
const animFrames = animFrameCount[0]

// Load all frames as separate textures (Image data is opaque in JS)
const fullTex = LoadTextureFromImage(imScarfyAnim)
const frameH = fullTex.height / animFrames
const frameW = fullTex.width

// Pre-load each frame as its own texture
const frameTex = []
for (let i = 0; i < animFrames; i++) {
  const frameImg = ImageFromImage(imScarfyAnim, { x: 0, y: i * frameH, width: frameW, height: frameH })
  frameTex.push(LoadTextureFromImage(frameImg))
  UnloadImage(frameImg)
}
UnloadImage(imScarfyAnim)
UnloadTexture(fullTex)

let currentAnimFrame = 0
let frameDelay = 8
let frameCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  frameCounter++
  if (frameCounter >= frameDelay) {
    currentAnimFrame = (currentAnimFrame + 1) % animFrames
    frameCounter = 0
  }

  if (IsKeyPressed(KEY_RIGHT)) frameDelay = Math.min(MAX_FRAME_DELAY, frameDelay + 1)
  else if (IsKeyPressed(KEY_LEFT)) frameDelay = Math.max(MIN_FRAME_DELAY, frameDelay - 1)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawText(TextFormat('TOTAL GIF FRAMES:  %02i', animFrames), 50, 30, 20, LIGHTGRAY)
  DrawText(TextFormat('CURRENT FRAME: %02i', currentAnimFrame), 50, 60, 20, GRAY)

  DrawText('FRAMES DELAY: ', 100, 305, 10, DARKGRAY)
  DrawText(TextFormat('%02i frames', frameDelay), 620, 305, 10, DARKGRAY)
  DrawText('PRESS RIGHT/LEFT KEYS to CHANGE SPEED!', 290, 350, 10, DARKGRAY)

  for (let i = 0; i < MAX_FRAME_DELAY; i++) {
    if (i < frameDelay) DrawRectangle(190 + 21 * i, 300, 20, 20, RED)
    DrawRectangleLines(190 + 21 * i, 300, 20, 20, MAROON)
  }

  const tex = frameTex[currentAnimFrame]
  DrawTexture(tex, GetScreenWidth() / 2 - tex.width / 2 | 0, 140, RAYWHITE)
  DrawText('(c) Scarfy sprite by Eiden Marsal', screenWidth - 200, screenHeight - 20, 10, GRAY)

  EndDrawing()
}

for (const t of frameTex) UnloadTexture(t)
CloseWindow()
