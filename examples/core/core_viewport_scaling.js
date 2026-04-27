import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode,
  DrawText, DrawCircleV, DrawRectangleRec, DrawRectangleLinesEx, DrawTexturePro,
  LoadRenderTexture, UnloadRenderTexture,
  GetScreenWidth, GetScreenHeight, IsWindowResized,
  GetMousePosition, IsMouseButtonPressed, CheckCollisionPointRec,
  TextFormat, Fade,
  WHITE, BLACK, LIGHTGRAY, BLUE, LIME, SKYBLUE,
  FLAG_WINDOW_RESIZABLE, MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const KEEP_ASPECT_INTEGER = 0, KEEP_HEIGHT_INTEGER = 1, KEEP_WIDTH_INTEGER = 2
const KEEP_ASPECT = 3, KEEP_HEIGHT = 4, KEEP_WIDTH = 5
const VIEWPORT_TYPE_COUNT = 6

const viewportTypeNames = [
  'KEEP_ASPECT_INTEGER', 'KEEP_HEIGHT_INTEGER', 'KEEP_WIDTH_INTEGER',
  'KEEP_ASPECT', 'KEEP_HEIGHT', 'KEEP_WIDTH',
]

const resolutionList = [{ x: 64, y: 64 }, { x: 256, y: 240 }, { x: 320, y: 180 }, { x: 3840, y: 2160 }]
const RESOLUTION_COUNT = resolutionList.length

function calcRects(type, sw, sh, gw, gh) {
  let src, dst
  switch (type) {
    case KEEP_ASPECT_INTEGER: {
      const r = Math.min(Math.trunc(sw / gw), Math.trunc(sh / gh))
      src = { x: 0, y: gh, width: gw, height: -gh }
      dst = { x: Math.trunc((sw - gw * r) * 0.5), y: Math.trunc((sh - gh * r) * 0.5), width: Math.trunc(gw * r), height: Math.trunc(gh * r) }
      break
    }
    case KEEP_HEIGHT_INTEGER: {
      const r = sh / gh
      const sw2 = Math.trunc(sw / r)
      src = { x: 0, y: 0, width: sw2, height: -gh }
      dst = { x: Math.trunc((sw - sw2 * r) * 0.5), y: Math.trunc((sh - gh * r) * 0.5), width: Math.trunc(sw2 * r), height: Math.trunc(gh * r) }
      break
    }
    case KEEP_WIDTH_INTEGER: {
      const r = sw / gw
      const sh2 = Math.trunc(sh / r)
      src = { x: 0, y: 0, width: gw, height: -sh2 }
      dst = { x: Math.trunc((sw - gw * r) * 0.5), y: Math.trunc((sh - sh2 * r) * 0.5), width: Math.trunc(gw * r), height: Math.trunc(sh2 * r) }
      break
    }
    case KEEP_ASPECT: {
      const r = Math.min(sw / gw, sh / gh)
      src = { x: 0, y: gh, width: gw, height: -gh }
      dst = { x: Math.trunc((sw - gw * r) * 0.5), y: Math.trunc((sh - gh * r) * 0.5), width: Math.trunc(gw * r), height: Math.trunc(gh * r) }
      break
    }
    case KEEP_HEIGHT: {
      const r = sh / gh
      const sw2 = Math.trunc(sw / r)
      src = { x: 0, y: 0, width: sw2, height: -gh }
      dst = { x: Math.trunc((sw - sw2 * r) * 0.5), y: Math.trunc((sh - gh * r) * 0.5), width: Math.trunc(sw2 * r), height: Math.trunc(gh * r) }
      break
    }
    case KEEP_WIDTH: default: {
      const r = sw / gw
      const sh2 = Math.trunc(sh / r)
      src = { x: 0, y: 0, width: gw, height: -sh2 }
      dst = { x: Math.trunc((sw - gw * r) * 0.5), y: Math.trunc((sh - sh2 * r) * 0.5), width: Math.trunc(gw * r), height: Math.trunc(sh2 * r) }
      break
    }
  }
  return { src, dst }
}

SetConfigFlags(FLAG_WINDOW_RESIZABLE)
InitWindow(800, 450, 'raylib [core] example - viewport scaling')

let resolutionIndex = 0
let gameWidth = resolutionList[0].x | 0
let gameHeight = resolutionList[0].y | 0
let viewportType = KEEP_ASPECT_INTEGER

let sw = GetScreenWidth(), sh = GetScreenHeight()
let { src: sourceRect, dst: destRect } = calcRects(viewportType, sw, sh, gameWidth, gameHeight)
let target = LoadRenderTexture(Math.abs(sourceRect.width) | 0, Math.abs(sourceRect.height) | 0)

const decResBtn = { x: 200, y: 30, width: 10, height: 10 }
const incResBtn = { x: 215, y: 30, width: 10, height: 10 }
const decTypeBtn = { x: 200, y: 45, width: 10, height: 10 }
const incTypeBtn = { x: 215, y: 45, width: 10, height: 10 }

function rebuild() {
  sw = GetScreenWidth(); sh = GetScreenHeight()
  const r = calcRects(viewportType, sw, sh, gameWidth, gameHeight)
  sourceRect = r.src; destRect = r.dst
  UnloadRenderTexture(target)
  target = LoadRenderTexture(Math.abs(sourceRect.width) | 0, Math.abs(sourceRect.height) | 0)
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsWindowResized()) rebuild()
  const mouse = GetMousePosition()
  const clicked = IsMouseButtonPressed(MOUSE_BUTTON_LEFT)

  if (CheckCollisionPointRec(mouse, decResBtn) && clicked) {
    resolutionIndex = (resolutionIndex + RESOLUTION_COUNT - 1) % RESOLUTION_COUNT
    gameWidth = resolutionList[resolutionIndex].x | 0
    gameHeight = resolutionList[resolutionIndex].y | 0
    rebuild()
  }
  if (CheckCollisionPointRec(mouse, incResBtn) && clicked) {
    resolutionIndex = (resolutionIndex + 1) % RESOLUTION_COUNT
    gameWidth = resolutionList[resolutionIndex].x | 0
    gameHeight = resolutionList[resolutionIndex].y | 0
    rebuild()
  }
  if (CheckCollisionPointRec(mouse, decTypeBtn) && clicked) { viewportType = (viewportType + VIEWPORT_TYPE_COUNT - 1) % VIEWPORT_TYPE_COUNT; rebuild() }
  if (CheckCollisionPointRec(mouse, incTypeBtn) && clicked) { viewportType = (viewportType + 1) % VIEWPORT_TYPE_COUNT; rebuild() }

  const relX = mouse.x - destRect.x
  const relY = mouse.y - destRect.y
  const ratioX = Math.abs(sourceRect.width) / destRect.width
  const texturePos = { x: relX * ratioX, y: relY * ratioX }

  BeginTextureMode(target)
  ClearBackground(WHITE)
  DrawCircleV(texturePos, 20, LIME)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTexturePro(target.texture, sourceRect, destRect, { x: 0, y: 0 }, 0, WHITE)
  const infoRect = { x: 5, y: 5, width: 330, height: 105 }
  DrawRectangleRec(infoRect, Fade(LIGHTGRAY, 0.7))
  DrawRectangleLinesEx(infoRect, 1, BLUE)
  DrawText(TextFormat('Window Resolution: %d x %d', sw, sh), 15, 15, 10, BLACK)
  DrawText(TextFormat('Game Resolution: %d x %d', gameWidth, gameHeight), 15, 30, 10, BLACK)
  DrawText(TextFormat('Type: %s', viewportTypeNames[viewportType]), 15, 45, 10, BLACK)
  const scaleX = destRect.width / Math.abs(sourceRect.width)
  const scaleY = destRect.height / Math.abs(sourceRect.height)
  DrawText(TextFormat('Scale ratio: %.2f x %.2f', scaleX, scaleY), 15, 60, 10, BLACK)
  DrawText(TextFormat('Source size: %.2f x %.2f', Math.abs(sourceRect.width), Math.abs(sourceRect.height)), 15, 75, 10, BLACK)
  DrawText(TextFormat('Destination size: %.2f x %.2f', destRect.width, destRect.height), 15, 90, 10, BLACK)
  DrawRectangleRec(decResBtn, SKYBLUE); DrawRectangleRec(incResBtn, SKYBLUE)
  DrawRectangleRec(decTypeBtn, SKYBLUE); DrawRectangleRec(incTypeBtn, SKYBLUE)
  DrawText('<', decTypeBtn.x + 3 | 0, decTypeBtn.y + 1 | 0, 10, BLACK)
  DrawText('>', incTypeBtn.x + 3 | 0, incTypeBtn.y + 1 | 0, 10, BLACK)
  DrawText('<', decResBtn.x + 3 | 0, decResBtn.y + 1 | 0, 10, BLACK)
  DrawText('>', incResBtn.x + 3 | 0, incResBtn.y + 1 | 0, 10, BLACK)
  EndDrawing()
}

UnloadRenderTexture(target)
CloseWindow()
