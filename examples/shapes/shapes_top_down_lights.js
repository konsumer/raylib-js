import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground, BeginTextureMode, EndTextureMode,
  DrawText, DrawCircle, DrawCircleGradient, DrawRectangleLines, DrawRectangleRec,
  DrawTextureRec, DrawTriangleFan, DrawFPS,
  LoadRenderTexture, UnloadRenderTexture, LoadTextureFromImage, UnloadTexture,
  GenImageColor, GenImageChecked, UnloadImage,
  IsMouseButtonDown, IsMouseButtonPressed, IsKeyPressed, GetMousePosition,
  CheckCollisionPointRec, CheckCollisionRecs, GetRandomValue,
  ColorAlpha, Vector2Normalize, Vector2Subtract, Vector2Add, Vector2Scale, Vector2Zero,
  rlSetBlendFactors, rlSetBlendMode, rlDrawRenderBatchActive,
  BLEND_CUSTOM, BLEND_ALPHA, BLEND_MULTIPLIED,
  RL_SRC_ALPHA, RL_MIN, RL_MAX,
  BLACK, WHITE, YELLOW, DARKBROWN, DARKGRAY, GREEN, DARKGREEN, PURPLE, DARKPURPLE, DARKBLUE,
  KEY_F1, MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT,
} from '../../lib/index.js'

const MAX_BOXES = 20
const MAX_SHADOWS = MAX_BOXES * 3
const MAX_LIGHTS = 16

// ShadowGeometry: { vertices: [4 Vector2] }
// LightInfo: { active, dirty, valid, position, mask, outerRadius, bounds, shadows: [], shadowCount }

const lights = Array.from({ length: MAX_LIGHTS }, () => ({
  active: false, dirty: false, valid: false,
  position: { x: 0, y: 0 },
  mask: null,
  outerRadius: 0,
  bounds: { x: 0, y: 0, width: 0, height: 0 },
  shadows: Array.from({ length: MAX_SHADOWS }, () => ({ vertices: [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }] })),
  shadowCount: 0,
}))

function moveLight(slot, x, y) {
  lights[slot].dirty = true
  lights[slot].position.x = x
  lights[slot].position.y = y
  lights[slot].bounds.x = x - lights[slot].outerRadius
  lights[slot].bounds.y = y - lights[slot].outerRadius
}

function computeShadowVolumeForEdge(slot, sp, ep) {
  if (lights[slot].shadowCount >= MAX_SHADOWS) return
  const extension = lights[slot].outerRadius * 2
  const spVec = Vector2Normalize(Vector2Subtract(sp, lights[slot].position))
  const spProj = Vector2Add(sp, Vector2Scale(spVec, extension))
  const epVec = Vector2Normalize(Vector2Subtract(ep, lights[slot].position))
  const epProj = Vector2Add(ep, Vector2Scale(epVec, extension))
  const s = lights[slot].shadows[lights[slot].shadowCount]
  s.vertices[0] = { ...sp }
  s.vertices[1] = { ...ep }
  s.vertices[2] = { ...epProj }
  s.vertices[3] = { ...spProj }
  lights[slot].shadowCount++
}

function drawLightMask(slot) {
  BeginTextureMode(lights[slot].mask)
  ClearBackground(WHITE)

  rlSetBlendFactors(RL_SRC_ALPHA, RL_SRC_ALPHA, RL_MIN)
  rlSetBlendMode(BLEND_CUSTOM)

  if (lights[slot].valid) DrawCircleGradient(lights[slot].position, lights[slot].outerRadius, ColorAlpha(WHITE, 0), WHITE)

  rlDrawRenderBatchActive()

  rlSetBlendMode(BLEND_ALPHA)
  rlSetBlendFactors(RL_SRC_ALPHA, RL_SRC_ALPHA, RL_MAX)
  rlSetBlendMode(BLEND_CUSTOM)

  for (let i = 0; i < lights[slot].shadowCount; i++) {
    DrawTriangleFan(lights[slot].shadows[i].vertices, 4, WHITE)
  }

  rlDrawRenderBatchActive()
  rlSetBlendMode(BLEND_ALPHA)
  EndTextureMode()
}

function setupLight(slot, x, y, radius) {
  lights[slot].active = true
  lights[slot].valid = false
  lights[slot].mask = LoadRenderTexture(GetScreenWidth(), GetScreenHeight())
  lights[slot].outerRadius = radius
  lights[slot].bounds.width = radius * 2
  lights[slot].bounds.height = radius * 2
  moveLight(slot, x, y)
  drawLightMask(slot)
}

function updateLight(slot, boxes) {
  if (!lights[slot].active || !lights[slot].dirty) return false
  lights[slot].dirty = false
  lights[slot].shadowCount = 0
  lights[slot].valid = false

  for (const box of boxes) {
    if (CheckCollisionPointRec(lights[slot].position, box)) return false
    if (!CheckCollisionRecs(lights[slot].bounds, box)) continue

    let sp = { x: box.x, y: box.y }
    let ep = { x: box.x + box.width, y: box.y }
    if (lights[slot].position.y > ep.y) computeShadowVolumeForEdge(slot, sp, ep)

    sp = { ...ep }; ep = { x: box.x + box.width, y: box.y + box.height }
    if (lights[slot].position.x < ep.x) computeShadowVolumeForEdge(slot, sp, ep)

    sp = { ...ep }; ep = { x: box.x, y: box.y + box.height }
    if (lights[slot].position.y < ep.y) computeShadowVolumeForEdge(slot, sp, ep)

    sp = { ...ep }; ep = { x: box.x, y: box.y }
    if (lights[slot].position.x > ep.x) computeShadowVolumeForEdge(slot, sp, ep)

    const s = lights[slot].shadows[lights[slot].shadowCount]
    s.vertices[0] = { x: box.x, y: box.y }
    s.vertices[1] = { x: box.x, y: box.y + box.height }
    s.vertices[2] = { x: box.x + box.width, y: box.y + box.height }
    s.vertices[3] = { x: box.x + box.width, y: box.y }
    lights[slot].shadowCount++
  }

  lights[slot].valid = true
  drawLightMask(slot)
  return true
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - top down lights')

const boxes = [
  { x: 150, y: 80, width: 40, height: 40 },
  { x: 1200, y: 700, width: 40, height: 40 },
  { x: 200, y: 600, width: 40, height: 40 },
  { x: 1000, y: 50, width: 40, height: 40 },
  { x: 500, y: 350, width: 40, height: 40 },
]
for (let i = 5; i < MAX_BOXES; i++) {
  boxes.push({ x: GetRandomValue(0, screenWidth), y: GetRandomValue(0, screenHeight), width: GetRandomValue(10, 100), height: GetRandomValue(10, 100) })
}

const img = GenImageChecked(64, 64, 32, 32, DARKBROWN, DARKGRAY)
const backgroundTexture = LoadTextureFromImage(img)
UnloadImage(img)

const lightMask = LoadRenderTexture(screenWidth, screenHeight)

setupLight(0, 600, 400, 300)
let nextLight = 1
let showLines = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
    const mp = GetMousePosition()
    moveLight(0, mp.x, mp.y)
  }

  if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT) && nextLight < MAX_LIGHTS) {
    const mp = GetMousePosition()
    setupLight(nextLight, mp.x, mp.y, 200)
    nextLight++
  }

  if (IsKeyPressed(KEY_F1)) showLines = !showLines

  let dirtyLights = false
  for (let i = 0; i < MAX_LIGHTS; i++) {
    if (updateLight(i, boxes)) dirtyLights = true
  }

  if (dirtyLights) {
    BeginTextureMode(lightMask)
    ClearBackground(BLACK)

    rlSetBlendFactors(RL_SRC_ALPHA, RL_SRC_ALPHA, RL_MIN)
    rlSetBlendMode(BLEND_CUSTOM)

    for (let i = 0; i < MAX_LIGHTS; i++) {
      if (lights[i].active) DrawTextureRec(lights[i].mask.texture, { x: 0, y: 0, width: screenWidth, height: -screenHeight }, Vector2Zero(), WHITE)
    }

    rlDrawRenderBatchActive()
    rlSetBlendMode(BLEND_ALPHA)
    EndTextureMode()
  }

  BeginDrawing()
  ClearBackground(BLACK)

  DrawTextureRec(backgroundTexture, { x: 0, y: 0, width: screenWidth, height: screenHeight }, Vector2Zero(), WHITE)
  DrawTextureRec(lightMask.texture, { x: 0, y: 0, width: screenWidth, height: -screenHeight }, Vector2Zero(), ColorAlpha(WHITE, showLines ? 0.75 : 1))

  for (let i = 0; i < MAX_LIGHTS; i++) {
    if (lights[i].active) DrawCircle(lights[i].position.x | 0, lights[i].position.y | 0, 10, i === 0 ? YELLOW : WHITE)
  }

  if (showLines) {
    for (let s = 0; s < lights[0].shadowCount; s++) {
      DrawTriangleFan(lights[0].shadows[s].vertices, 4, DARKPURPLE)
    }
    for (const box of boxes) {
      if (CheckCollisionRecs(box, lights[0].bounds)) DrawRectangleRec(box, PURPLE)
      DrawRectangleLines(box.x | 0, box.y | 0, box.width | 0, box.height | 0, DARKBLUE)
    }
    DrawText('(F1) Hide Shadow Volumes', 10, 50, 10, GREEN)
  } else {
    DrawText('(F1) Show Shadow Volumes', 10, 50, 10, GREEN)
  }

  DrawFPS(screenWidth - 80, 10)
  DrawText('Drag to move light #1', 10, 10, 10, DARKGREEN)
  DrawText('Right click to add new light', 10, 30, 10, DARKGREEN)

  EndDrawing()
}

UnloadTexture(backgroundTexture)
UnloadRenderTexture(lightMask)
for (let i = 0; i < MAX_LIGHTS; i++) {
  if (lights[i].active) UnloadRenderTexture(lights[i].mask)
}
CloseWindow()
