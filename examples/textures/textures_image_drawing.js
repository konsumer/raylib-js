import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawRectangleLines,
  LoadImage, UnloadImage, ImageCrop, ImageFlipHorizontal, ImageResize, ImageDraw,
  ImageDrawPixel, ImageDrawCircleLines, ImageDrawRectangle,
  LoadFont, UnloadFont, ImageDrawTextEx,
  LoadTextureFromImage, UnloadTexture,
  RAYWHITE, WHITE, DARKGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image drawing')

const cat = LoadImage('resources/cat.png')
ImageCrop(cat, { x: 100, y: 10, width: 280, height: 380 })
ImageFlipHorizontal(cat)
ImageResize(cat, 150, 200)

const parrots = LoadImage('resources/parrots.png')
ImageDraw(parrots, cat, { x: 0, y: 0, width: 150, height: 200 }, { x: 30, y: 40, width: 225, height: 300 }, WHITE)
ImageCrop(parrots, { x: 0, y: 50, width: 512, height: 284 })

ImageDrawPixel(parrots, 10, 10, RAYWHITE)
ImageDrawCircleLines(parrots, 10, 10, 5, RAYWHITE)
ImageDrawRectangle(parrots, 5, 20, 10, 10, RAYWHITE)

UnloadImage(cat)

const font = LoadFont('resources/custom_jupiter_crash.png')
ImageDrawTextEx(parrots, font, 'PARROTS & CAT', { x: 300, y: 230 }, font.baseSize, -2, WHITE)
UnloadFont(font)

const texture = LoadTextureFromImage(parrots)
UnloadImage(parrots)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexture(texture, screenWidth / 2 - texture.width / 2 | 0, screenHeight / 2 - texture.height / 2 - 40 | 0, WHITE)
  DrawRectangleLines(screenWidth / 2 - texture.width / 2 | 0, screenHeight / 2 - texture.height / 2 - 40 | 0, texture.width, texture.height, DARKGRAY)
  DrawText('We are drawing only one texture from various images composed!', 240, 350, 10, DARKGRAY)
  DrawText('Source images have been cropped, scaled, flipped and copied one over the other.', 190, 370, 10, DARKGRAY)
  EndDrawing()
}

UnloadTexture(texture)
CloseWindow()
