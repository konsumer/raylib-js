import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode,
  DrawText, DrawTextureRec, DrawCircle, DrawCircleLines, DrawRectangle, DrawRectangleRec, DrawRectangleLinesEx, DrawLine,
  LoadRenderTexture, UnloadRenderTexture,
  GetMousePosition, GetMouseX, GetMouseY, GetMouseWheelMove,
  GetGestureDetected, GetScreenWidth,
  IsMouseButtonDown, IsMouseButtonPressed, IsMouseButtonReleased,
  CheckCollisionPointRec, IsKeyPressed,
  LoadImageFromTexture, UnloadImage, ImageFlipVertical, ExportImage,
  Fade, TextFormat,
  RAYWHITE, YELLOW, GOLD, ORANGE, PINK, RED, MAROON, GREEN, LIME, DARKGREEN,
  SKYBLUE, BLUE, DARKBLUE, PURPLE, VIOLET, DARKPURPLE, BEIGE, BROWN, DARKBROWN,
  LIGHTGRAY, GRAY, DARKGRAY, BLACK, WHITE,
  KEY_C, KEY_S, KEY_RIGHT, KEY_LEFT,
  MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT,
  GESTURE_DRAG,
} from '../../lib/index.js'

const MAX_COLORS_COUNT = 23
const colors = [
  RAYWHITE, YELLOW, GOLD, ORANGE, PINK, RED, MAROON, GREEN, LIME, DARKGREEN,
  SKYBLUE, BLUE, DARKBLUE, PURPLE, VIOLET, DARKPURPLE, BEIGE, BROWN, DARKBROWN,
  LIGHTGRAY, GRAY, DARKGRAY, BLACK,
]

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - mouse painting')

const colorsRecs = Array.from({ length: MAX_COLORS_COUNT }, (_, i) => ({
  x: 10 + 30 * i + 2 * i, y: 10, width: 30, height: 30,
}))

let colorSelected = 0
let colorSelectedPrev = colorSelected
let colorMouseHover = 0
let brushSize = 20
let mouseWasPressed = false

const btnSaveRec = { x: 750, y: 10, width: 40, height: 30 }
let btnSaveMouseHover = false
let showSaveMessage = false
let saveMessageCounter = 0

const target = LoadRenderTexture(screenWidth, screenHeight)

BeginTextureMode(target)
ClearBackground(colors[0])
EndTextureMode()

SetTargetFPS(120)

while (!WindowShouldClose()) {
  const mousePos = GetMousePosition()

  if (IsKeyPressed(KEY_RIGHT)) colorSelected = Math.min(MAX_COLORS_COUNT - 1, colorSelected + 1)
  else if (IsKeyPressed(KEY_LEFT)) colorSelected = Math.max(0, colorSelected - 1)

  colorMouseHover = -1
  for (let i = 0; i < MAX_COLORS_COUNT; i++) {
    if (CheckCollisionPointRec(mousePos, colorsRecs[i])) { colorMouseHover = i; break }
  }

  if (colorMouseHover >= 0 && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
    colorSelected = colorMouseHover
    colorSelectedPrev = colorSelected
  }

  brushSize += GetMouseWheelMove() * 5
  if (brushSize < 2) brushSize = 2
  if (brushSize > 50) brushSize = 50

  if (IsKeyPressed(KEY_C)) {
    BeginTextureMode(target)
    ClearBackground(colors[0])
    EndTextureMode()
  }

  if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) || GetGestureDetected() === GESTURE_DRAG) {
    BeginTextureMode(target)
    if (mousePos.y > 50) DrawCircle(mousePos.x | 0, mousePos.y | 0, brushSize, colors[colorSelected])
    EndTextureMode()
  }

  if (IsMouseButtonDown(MOUSE_BUTTON_RIGHT)) {
    if (!mouseWasPressed) { colorSelectedPrev = colorSelected; colorSelected = 0 }
    mouseWasPressed = true
    BeginTextureMode(target)
    if (mousePos.y > 50) DrawCircle(mousePos.x | 0, mousePos.y | 0, brushSize, colors[0])
    EndTextureMode()
  } else if (IsMouseButtonReleased(MOUSE_BUTTON_RIGHT) && mouseWasPressed) {
    colorSelected = colorSelectedPrev
    mouseWasPressed = false
  }

  btnSaveMouseHover = CheckCollisionPointRec(mousePos, btnSaveRec)

  if ((btnSaveMouseHover && IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) || IsKeyPressed(KEY_S)) {
    const image = LoadImageFromTexture(target.texture)
    ImageFlipVertical(image)
    ExportImage(image, 'my_amazing_texture_painting.png')
    UnloadImage(image)
    showSaveMessage = true
  }

  if (showSaveMessage) {
    saveMessageCounter++
    if (saveMessageCounter > 240) { showSaveMessage = false; saveMessageCounter = 0 }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawTextureRec(target.texture, { x: 0, y: 0, width: target.texture.width, height: -target.texture.height }, { x: 0, y: 0 }, WHITE)

  if (mousePos.y > 50) {
    if (IsMouseButtonDown(MOUSE_BUTTON_RIGHT)) DrawCircleLines(GetMouseX(), GetMouseY(), brushSize, GRAY)
    else DrawCircle(GetMouseX(), GetMouseY(), brushSize, colors[colorSelected])
  }

  DrawRectangle(0, 0, GetScreenWidth(), 50, RAYWHITE)
  DrawLine(0, 50, GetScreenWidth(), 50, LIGHTGRAY)

  for (let i = 0; i < MAX_COLORS_COUNT; i++) DrawRectangleRec(colorsRecs[i], colors[i])
  DrawRectangleLines(10, 10, 30, 30, LIGHTGRAY)

  if (colorMouseHover >= 0) DrawRectangleRec(colorsRecs[colorMouseHover], Fade(WHITE, 0.6))

  DrawRectangleLinesEx({
    x: colorsRecs[colorSelected].x - 2, y: colorsRecs[colorSelected].y - 2,
    width: colorsRecs[colorSelected].width + 4, height: colorsRecs[colorSelected].height + 4,
  }, 2, BLACK)

  DrawRectangleLinesEx(btnSaveRec, 2, btnSaveMouseHover ? RED : BLACK)
  DrawText('SAVE!', 755, 20, 10, btnSaveMouseHover ? RED : BLACK)

  if (showSaveMessage) {
    DrawRectangle(0, 0, GetScreenWidth(), screenHeight, Fade(RAYWHITE, 0.8))
    DrawRectangle(0, 150, GetScreenWidth(), 80, BLACK)
    DrawText('IMAGE SAVED!', 150, 180, 20, RAYWHITE)
  }

  EndDrawing()
}

UnloadRenderTexture(target)
CloseWindow()
