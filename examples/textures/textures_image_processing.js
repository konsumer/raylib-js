import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawRectangleRec, DrawRectangleLines,
  LoadImage, UnloadImage, ImageFormat, ImageCopy,
  ImageColorGrayscale, ImageColorTint, ImageColorInvert, ImageColorContrast, ImageColorBrightness,
  ImageBlurGaussian, ImageFlipVertical, ImageFlipHorizontal,
  LoadTextureFromImage, UnloadTexture, UpdateTexture, LoadImageColors, UnloadImageColors,
  GetMousePosition, IsMouseButtonReleased, CheckCollisionPointRec, IsKeyPressed, MeasureText,
  RAYWHITE, SKYBLUE, LIGHTGRAY, BLUE, GRAY, DARKBLUE, DARKGRAY, GREEN, BLACK, WHITE,
  MOUSE_BUTTON_LEFT,
  KEY_DOWN, KEY_UP,
  PIXELFORMAT_UNCOMPRESSED_R8G8B8A8,
} from '../../lib/index.js'

const NUM_PROCESSES = 9
const processText = [
  'NO PROCESSING', 'COLOR GRAYSCALE', 'COLOR TINT', 'COLOR INVERT',
  'COLOR CONTRAST', 'COLOR BRIGHTNESS', 'GAUSSIAN BLUR', 'FLIP VERTICAL', 'FLIP HORIZONTAL',
]

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image processing')

const imOrigin = LoadImage('resources/parrots.png')
ImageFormat(imOrigin, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8)
const texture = LoadTextureFromImage(imOrigin)

let imCopy = ImageCopy(imOrigin)
let currentProcess = 0
let textureReload = false

const toggleRecs = Array.from({ length: NUM_PROCESSES }, (_, i) => ({ x: 40, y: 50 + 32 * i, width: 150, height: 30 }))
let mouseHoverRec = -1

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouse = GetMousePosition()
  mouseHoverRec = -1
  for (let i = 0; i < NUM_PROCESSES; i++) {
    if (CheckCollisionPointRec(mouse, toggleRecs[i])) {
      mouseHoverRec = i
      if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) { currentProcess = i; textureReload = true }
      break
    }
  }

  if (IsKeyPressed(KEY_DOWN)) { currentProcess = (currentProcess + 1) % NUM_PROCESSES; textureReload = true }
  else if (IsKeyPressed(KEY_UP)) { currentProcess = (currentProcess + NUM_PROCESSES - 1) % NUM_PROCESSES; textureReload = true }

  if (textureReload) {
    UnloadImage(imCopy)
    imCopy = ImageCopy(imOrigin)
    switch (currentProcess) {
      case 1: ImageColorGrayscale(imCopy); break
      case 2: ImageColorTint(imCopy, GREEN); break
      case 3: ImageColorInvert(imCopy); break
      case 4: ImageColorContrast(imCopy, -40); break
      case 5: ImageColorBrightness(imCopy, -80); break
      case 6: ImageBlurGaussian(imCopy, 10); break
      case 7: ImageFlipVertical(imCopy); break
      case 8: ImageFlipHorizontal(imCopy); break
    }
    const pixels = LoadImageColors(imCopy)
    UpdateTexture(texture, pixels)
    UnloadImageColors(pixels)
    textureReload = false
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('IMAGE PROCESSING:', 40, 30, 10, DARKGRAY)
  for (let i = 0; i < NUM_PROCESSES; i++) {
    const active = i === currentProcess || i === mouseHoverRec
    DrawRectangleRec(toggleRecs[i], active ? SKYBLUE : LIGHTGRAY)
    DrawRectangleLines(toggleRecs[i].x | 0, toggleRecs[i].y | 0, toggleRecs[i].width | 0, toggleRecs[i].height | 0, active ? BLUE : GRAY)
    DrawText(processText[i], toggleRecs[i].x + toggleRecs[i].width / 2 - MeasureText(processText[i], 10) / 2 | 0, toggleRecs[i].y + 11 | 0, 10, active ? DARKBLUE : DARKGRAY)
  }
  DrawTexture(texture, screenWidth - texture.width - 60, screenHeight / 2 - texture.height / 2 | 0, WHITE)
  DrawRectangleLines(screenWidth - texture.width - 60, screenHeight / 2 - texture.height / 2 | 0, texture.width, texture.height, BLACK)
  EndDrawing()
}

UnloadTexture(texture)
UnloadImage(imOrigin)
UnloadImage(imCopy)
CloseWindow()
