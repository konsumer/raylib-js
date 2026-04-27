import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture,
  GenImageGradientLinear, GenImageGradientRadial, GenImageGradientSquare,
  GenImageChecked, GenImageWhiteNoise, GenImagePerlinNoise, GenImageCellular,
  LoadTextureFromImage, UnloadTexture, UnloadImage,
  IsMouseButtonPressed, IsKeyPressed,
  RAYWHITE, WHITE, GRAY, RED, BLUE, BLACK,
  MOUSE_BUTTON_LEFT, KEY_RIGHT,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image generation')

const imageNames = [
  'VERTICAL GRADIENT', 'HORIZONTAL GRADIENT', 'DIAGONAL GRADIENT',
  'RADIAL GRADIENT', 'SQUARE GRADIENT', 'CHECKED', 'WHITE NOISE', 'PERLIN NOISE', 'CELLULAR',
]

const imgs = [
  GenImageGradientLinear(screenWidth, screenHeight, 0, RED, BLUE),
  GenImageGradientLinear(screenWidth, screenHeight, 90, RED, BLUE),
  GenImageGradientLinear(screenWidth, screenHeight, 45, RED, BLUE),
  GenImageGradientRadial(screenWidth, screenHeight, 0, WHITE, BLACK),
  GenImageGradientSquare(screenWidth, screenHeight, 0, WHITE, BLACK),
  GenImageChecked(screenWidth, screenHeight, 32, 32, RED, BLUE),
  GenImageWhiteNoise(screenWidth, screenHeight, 0.5),
  GenImagePerlinNoise(screenWidth, screenHeight, 50, 50, 4),
  GenImageCellular(screenWidth, screenHeight, 32),
]

const textures = imgs.map(img => {
  const t = LoadTextureFromImage(img)
  UnloadImage(img)
  return t
})

let currentTexture = 0
SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || IsKeyPressed(KEY_RIGHT)) {
    currentTexture = (currentTexture + 1) % textures.length
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexture(textures[currentTexture], 0, 0, WHITE)
  DrawText('CURRENT TEXTURE:', 30, 400, 20, GRAY)
  DrawText(imageNames[currentTexture], 30 + 200, 400, 20, RED)
  DrawText('<- Previous / Next IMAGE ->  (click or press RIGHT key)', 190, 430, 10, GRAY)
  EndDrawing()
}

for (const t of textures) UnloadTexture(t)
CloseWindow()
