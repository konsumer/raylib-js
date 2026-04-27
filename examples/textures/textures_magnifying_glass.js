import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode2D, EndMode2D, BeginBlendMode, EndBlendMode,
  DrawText, DrawTexture, DrawTextureRec, DrawRing, DrawCircle,
  LoadTexture, UnloadTexture,
  LoadRenderTexture, UnloadRenderTexture,
  GenImageColor, LoadTextureFromImage, UnloadImage, ImageDrawCircle,
  GetMousePosition, ColorAlpha,
  RAYWHITE, WHITE, BLACK, BLEND_MULTIPLIED,
  CAMERA_PERSPECTIVE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - magnifying glass')

const bunny = LoadTexture('resources/raybunny.png')
const parrots = LoadTexture('resources/parrots.png')

const circle = GenImageColor(256, 256, { r: 0, g: 0, b: 0, a: 0 })
ImageDrawCircle(circle, 128, 128, 128, WHITE)
const mask = LoadTextureFromImage(circle)
UnloadImage(circle)

const magnifiedWorld = LoadRenderTexture(256, 256)

const camera = {
  offset: { x: 128, y: 128 },
  target: { x: 0, y: 0 },
  rotation: 0,
  zoom: 2,
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mPos = GetMousePosition()
  camera.target = { ...mPos }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawTexture(parrots, 144, 33, WHITE)
  DrawText('Use the magnifying glass to find hidden bunnies!', 154, 6, 20, BLACK)

  BeginTextureMode(magnifiedWorld)
  ClearBackground(RAYWHITE)
  BeginMode2D(camera)
  DrawTexture(parrots, 144, 33, WHITE)
  DrawText('Use the magnifying glass to find hidden bunnies!', 154, 6, 20, BLACK)

  BeginBlendMode(BLEND_MULTIPLIED)
  DrawTexture(bunny, 250, 350, WHITE)
  DrawTexture(bunny, 500, 100, WHITE)
  DrawTexture(bunny, 420, 300, WHITE)
  DrawTexture(bunny, 650, 10, WHITE)
  EndBlendMode()

  EndMode2D()
  // Note: circular mask via rlSetBlendFactorsSeparate not available in JS
  // The mask texture is drawn without the custom separate blend mode
  EndTextureMode()

  // Draw the magnified circle portion
  DrawTextureRec(magnifiedWorld.texture, { x: 0, y: 0, width: 256, height: -256 }, { x: mPos.x - 128, y: mPos.y - 128 }, WHITE)

  DrawRing(mPos, 126, 130, 0, 360, 64, BLACK)

  const rx = mPos.x / 800
  const ry = mPos.y / 800
  DrawCircle(mPos.x - 64 * rx - 32 | 0, mPos.y - 64 * ry - 32 | 0, 4, ColorAlpha(WHITE, 0.5))

  EndDrawing()
}

UnloadTexture(parrots)
UnloadTexture(bunny)
UnloadTexture(mask)
UnloadRenderTexture(magnifiedWorld)
CloseWindow()
