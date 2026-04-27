import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTextureV, DrawTexture,
  LoadImage, UnloadImage, ImageDrawTextEx,
  LoadFontEx, UnloadFont,
  LoadTextureFromImage, UnloadTexture,
  IsKeyDown,
  RAYWHITE, RED, WHITE, BLACK, DARKGRAY,
  KEY_SPACE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image text')

const parrots = LoadImage('resources/parrots.png')
const font = LoadFontEx('resources/KAISG.ttf', 64, 0, 0)

ImageDrawTextEx(parrots, font, '[Parrots font drawing]', { x: 20, y: 20 }, font.baseSize, 0, RED)

const texture = LoadTextureFromImage(parrots)
UnloadImage(parrots)

const position = {
  x: screenWidth / 2 - texture.width / 2,
  y: screenHeight / 2 - texture.height / 2 - 20,
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const showFont = IsKeyDown(KEY_SPACE)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (!showFont) {
    DrawTextureV(texture, position, WHITE)
    DrawTextEx(font, '[Parrots font drawing]', { x: position.x + 20, y: position.y + 20 + 280 }, font.baseSize, 0, WHITE)
  } else {
    DrawTexture(font.texture, screenWidth / 2 - font.texture.width / 2 | 0, 50, BLACK)
  }

  DrawText('PRESS SPACE to SHOW FONT ATLAS USED', 290, 420, 10, DARKGRAY)
  EndDrawing()
}

UnloadTexture(texture)
UnloadFont(font)
CloseWindow()
