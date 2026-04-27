import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture,
  LoadImage, ImageRotate, LoadTextureFromImage, UnloadImage, UnloadTexture,
  IsMouseButtonPressed, IsKeyPressed,
  RAYWHITE, WHITE, DARKGRAY,
  MOUSE_BUTTON_LEFT, KEY_RIGHT,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image rotate')

const rotations = [45, 90, -90]
const textures = rotations.map(angle => {
  const img = LoadImage('resources/raylib_logo.png')
  ImageRotate(img, angle)
  const tex = LoadTextureFromImage(img)
  UnloadImage(img)
  return tex
})

let currentTexture = 0
SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || IsKeyPressed(KEY_RIGHT)) {
    currentTexture = (currentTexture + 1) % textures.length
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  const t = textures[currentTexture]
  DrawTexture(t, screenWidth / 2 - t.width / 2 | 0, screenHeight / 2 - t.height / 2 | 0, WHITE)
  DrawText('Press LEFT MOUSE BUTTON to rotate the image clockwise', 250, 420, 10, DARKGRAY)
  EndDrawing()
}

for (const t of textures) UnloadTexture(t)
CloseWindow()
