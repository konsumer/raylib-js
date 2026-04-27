import {
  SetConfigFlags, InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetWindowMinSize,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode,
  DrawText, DrawTexturePro, DrawRectangle,
  LoadRenderTexture, UnloadRenderTexture, SetTextureFilter,
  GetScreenWidth, GetScreenHeight, GetRandomValue,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, BLACK, WHITE, GREEN, YELLOW,
  FLAG_WINDOW_RESIZABLE, FLAG_VSYNC_HINT,
  KEY_SPACE, TEXTURE_FILTER_BILINEAR,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

SetConfigFlags(FLAG_WINDOW_RESIZABLE | FLAG_VSYNC_HINT)
InitWindow(screenWidth, screenHeight, 'raylib [core] example - window letterbox')
SetWindowMinSize(320, 240)

const gameScreenWidth = 640
const gameScreenHeight = 480

const target = LoadRenderTexture(gameScreenWidth, gameScreenHeight)
SetTextureFilter(target.texture, TEXTURE_FILTER_BILINEAR)

const colors = Array.from({ length: 10 }, () => ({
  r: GetRandomValue(100, 250), g: GetRandomValue(50, 150), b: GetRandomValue(10, 100), a: 255
}))

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const scale = Math.min(GetScreenWidth() / gameScreenWidth, GetScreenHeight() / gameScreenHeight)

  if (IsKeyPressed(KEY_SPACE)) {
    for (let i = 0; i < 10; i++) {
      colors[i] = { r: GetRandomValue(100, 250), g: GetRandomValue(50, 150), b: GetRandomValue(10, 100), a: 255 }
    }
  }

  BeginTextureMode(target)
  ClearBackground(RAYWHITE)
  for (let i = 0; i < 10; i++) {
    DrawRectangle(0, (gameScreenHeight / 10) * i | 0, gameScreenWidth, gameScreenHeight / 10 | 0, colors[i])
  }
  DrawText('If executed inside a window,\nyou can resize the window,\nand see the screen scaling!', 10, 25, 20, WHITE)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTexturePro(
    target.texture,
    { x: 0, y: 0, width: target.texture.width, height: -target.texture.height },
    {
      x: (GetScreenWidth() - gameScreenWidth * scale) * 0.5,
      y: (GetScreenHeight() - gameScreenHeight * scale) * 0.5,
      width: gameScreenWidth * scale,
      height: gameScreenHeight * scale
    },
    { x: 0, y: 0 }, 0, WHITE
  )
  EndDrawing()
}

UnloadRenderTexture(target)
CloseWindow()
