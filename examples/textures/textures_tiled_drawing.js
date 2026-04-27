import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth, GetScreenHeight, GetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawTexturePro, DrawRectangle, DrawRectangleRec, DrawRectangleLinesEx,
  LoadTexture, UnloadTexture, SetTextureFilter, IsWindowResized, SetConfigFlags,
  GetMousePosition, IsMouseButtonPressed, CheckCollisionPointRec, IsKeyPressed,
  TextFormat, ColorAlpha,
  BLACK, MAROON, ORANGE, BLUE, PURPLE, BEIGE, LIME, RED, DARKGRAY, SKYBLUE,
  RAYWHITE, LIGHTGRAY, DARKBLUE, WHITE,
  KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_SPACE,
  FLAG_WINDOW_RESIZABLE,
  MOUSE_BUTTON_LEFT,
  TEXTURE_FILTER_BILINEAR,
} from '../../lib/index.js'

const OPT_WIDTH = 220
const MARGIN_SIZE = 8
const COLOR_SIZE = 16

function drawTextureTiled(texture, source, dest, origin, rotation, scale, tint) {
  if (!texture || scale <= 0) return
  if (source.width === 0 || source.height === 0) return
  const tileWidth = source.width * scale | 0
  const tileHeight = source.height * scale | 0

  if (dest.width < tileWidth && dest.height < tileHeight) {
    DrawTexturePro(texture, {
      x: source.x, y: source.y,
      width: (dest.width / tileWidth) * source.width,
      height: (dest.height / tileHeight) * source.height,
    }, dest, origin, rotation, tint)
  } else if (dest.width <= tileWidth) {
    let dy = 0
    for (; dy + tileHeight < dest.height; dy += tileHeight) {
      DrawTexturePro(texture, { x: source.x, y: source.y, width: (dest.width / tileWidth) * source.width, height: source.height },
        { x: dest.x, y: dest.y + dy, width: dest.width, height: tileHeight }, origin, rotation, tint)
    }
    if (dy < dest.height) {
      DrawTexturePro(texture, { x: source.x, y: source.y, width: (dest.width / tileWidth) * source.width, height: ((dest.height - dy) / tileHeight) * source.height },
        { x: dest.x, y: dest.y + dy, width: dest.width, height: dest.height - dy }, origin, rotation, tint)
    }
  } else if (dest.height <= tileHeight) {
    let dx = 0
    for (; dx + tileWidth < dest.width; dx += tileWidth) {
      DrawTexturePro(texture, { x: source.x, y: source.y, width: source.width, height: (dest.height / tileHeight) * source.height },
        { x: dest.x + dx, y: dest.y, width: tileWidth, height: dest.height }, origin, rotation, tint)
    }
    if (dx < dest.width) {
      DrawTexturePro(texture, { x: source.x, y: source.y, width: ((dest.width - dx) / tileWidth) * source.width, height: (dest.height / tileHeight) * source.height },
        { x: dest.x + dx, y: dest.y, width: dest.width - dx, height: dest.height }, origin, rotation, tint)
    }
  } else {
    let dx = 0
    for (; dx + tileWidth < dest.width; dx += tileWidth) {
      let dy = 0
      for (; dy + tileHeight < dest.height; dy += tileHeight) {
        DrawTexturePro(texture, source, { x: dest.x + dx, y: dest.y + dy, width: tileWidth, height: tileHeight }, origin, rotation, tint)
      }
      if (dy < dest.height) {
        DrawTexturePro(texture, { x: source.x, y: source.y, width: source.width, height: ((dest.height - dy) / tileHeight) * source.height },
          { x: dest.x + dx, y: dest.y + dy, width: tileWidth, height: dest.height - dy }, origin, rotation, tint)
      }
    }
    if (dx < dest.width) {
      let dy = 0
      for (; dy + tileHeight < dest.height; dy += tileHeight) {
        DrawTexturePro(texture, { x: source.x, y: source.y, width: ((dest.width - dx) / tileWidth) * source.width, height: source.height },
          { x: dest.x + dx, y: dest.y + dy, width: dest.width - dx, height: tileHeight }, origin, rotation, tint)
      }
      if (dy < dest.height) {
        DrawTexturePro(texture, { x: source.x, y: source.y, width: ((dest.width - dx) / tileWidth) * source.width, height: ((dest.height - dy) / tileHeight) * source.height },
          { x: dest.x + dx, y: dest.y + dy, width: dest.width - dx, height: dest.height - dy }, origin, rotation, tint)
      }
    }
  }
}

SetConfigFlags(FLAG_WINDOW_RESIZABLE)
InitWindow(800, 450, 'raylib [textures] example - tiled drawing')

const texPattern = LoadTexture('resources/patterns.png')
SetTextureFilter(texPattern, TEXTURE_FILTER_BILINEAR)

const recPattern = [
  { x: 3, y: 3, width: 66, height: 66 },
  { x: 75, y: 3, width: 100, height: 100 },
  { x: 3, y: 75, width: 66, height: 66 },
  { x: 7, y: 156, width: 50, height: 50 },
  { x: 85, y: 106, width: 90, height: 45 },
  { x: 75, y: 154, width: 100, height: 60 },
]

const colors = [BLACK, MAROON, ORANGE, BLUE, PURPLE, BEIGE, LIME, RED, DARKGRAY, SKYBLUE]
const MAX_COLORS = colors.length

const colorRec = Array.from({ length: MAX_COLORS }, (_, i) => {
  let x = 0, y = 0
  for (let j = 0; j < i; j++) {
    if (j === MAX_COLORS / 2 - 1) { x = 0; y += COLOR_SIZE + MARGIN_SIZE }
    else x += COLOR_SIZE * 2 + MARGIN_SIZE
  }
  return { x: 2 + MARGIN_SIZE + x, y: 22 + 256 + MARGIN_SIZE + y, width: COLOR_SIZE * 2, height: COLOR_SIZE }
})

let activePattern = 0, activeCol = 0
let scale = 1.0, rotation = 0.0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
    const mouse = GetMousePosition()
    for (let i = 0; i < recPattern.length; i++) {
      const r = recPattern[i]
      if (CheckCollisionPointRec(mouse, { x: 2 + MARGIN_SIZE + r.x, y: 40 + MARGIN_SIZE + r.y, width: r.width, height: r.height })) {
        activePattern = i; break
      }
    }
    for (let i = 0; i < MAX_COLORS; i++) {
      if (CheckCollisionPointRec(mouse, colorRec[i])) { activeCol = i; break }
    }
  }

  if (IsKeyPressed(KEY_UP)) scale = Math.min(10, scale + 0.25)
  if (IsKeyPressed(KEY_DOWN)) scale = Math.max(0.25, scale - 0.25)
  if (IsKeyPressed(KEY_LEFT)) rotation -= 25
  if (IsKeyPressed(KEY_RIGHT)) rotation += 25
  if (IsKeyPressed(KEY_SPACE)) { rotation = 0; scale = 1 }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  drawTextureTiled(texPattern, recPattern[activePattern], {
    x: OPT_WIDTH + MARGIN_SIZE, y: MARGIN_SIZE,
    width: GetScreenWidth() - OPT_WIDTH - 2 * MARGIN_SIZE,
    height: GetScreenHeight() - 2 * MARGIN_SIZE,
  }, { x: 0, y: 0 }, rotation, scale, colors[activeCol])

  DrawRectangle(MARGIN_SIZE, MARGIN_SIZE, OPT_WIDTH - MARGIN_SIZE, GetScreenHeight() - 2 * MARGIN_SIZE, ColorAlpha(LIGHTGRAY, 0.5))

  DrawText('Select Pattern', 2 + MARGIN_SIZE, 30 + MARGIN_SIZE, 10, BLACK)
  DrawTexture(texPattern, 2 + MARGIN_SIZE, 40 + MARGIN_SIZE, BLACK)
  const ap = recPattern[activePattern]
  DrawRectangle(2 + MARGIN_SIZE + ap.x | 0, 40 + MARGIN_SIZE + ap.y | 0, ap.width | 0, ap.height | 0, ColorAlpha(DARKBLUE, 0.3))

  DrawText('Select Color', 2 + MARGIN_SIZE, 10 + 256 + MARGIN_SIZE, 10, BLACK)
  for (let i = 0; i < MAX_COLORS; i++) {
    DrawRectangleRec(colorRec[i], colors[i])
    if (activeCol === i) DrawRectangleLinesEx(colorRec[i], 3, ColorAlpha(WHITE, 0.5))
  }

  DrawText('Scale (UP/DOWN to change)', 2 + MARGIN_SIZE, 80 + 256 + MARGIN_SIZE, 10, BLACK)
  DrawText(TextFormat('%.2fx', scale), 2 + MARGIN_SIZE, 92 + 256 + MARGIN_SIZE, 20, BLACK)
  DrawText('Rotation (LEFT/RIGHT to change)', 2 + MARGIN_SIZE, 122 + 256 + MARGIN_SIZE, 10, BLACK)
  DrawText(TextFormat('%.0f degrees', rotation), 2 + MARGIN_SIZE, 134 + 256 + MARGIN_SIZE, 20, BLACK)
  DrawText('Press [SPACE] to reset', 2 + MARGIN_SIZE, 164 + 256 + MARGIN_SIZE, 10, DARKBLUE)
  DrawText(TextFormat('%i FPS', GetFPS()), 2 + MARGIN_SIZE, 2 + MARGIN_SIZE, 20, BLACK)

  EndDrawing()
}

UnloadTexture(texPattern)
CloseWindow()
