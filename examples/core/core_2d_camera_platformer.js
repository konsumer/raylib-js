import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode2D, EndMode2D,
  DrawText, DrawRectangleRec, DrawCircleV,
  GetFrameTime, GetMouseWheelMove,
  GetWorldToScreen2D, GetScreenToWorld2D,
  IsKeyPressed, IsKeyDown,
  Vector2Subtract, Vector2Length, Vector2Add, Vector2Scale,
  LIGHTGRAY, GRAY, RED, GOLD, BLACK, DARKGRAY,
  KEY_LEFT, KEY_RIGHT, KEY_SPACE, KEY_R, KEY_C,
} from '../../lib/index.js'

const G = 400
const PLAYER_JUMP_SPD = 350
const PLAYER_HOR_SPD = 200

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 2d camera platformer')

const player = { position: { x: 400, y: 280 }, speed: 0, canJump: false }
const envItems = [
  { rect: { x: 0, y: 0, width: 1000, height: 400 }, blocking: false, color: LIGHTGRAY },
  { rect: { x: 0, y: 400, width: 1000, height: 200 }, blocking: true, color: GRAY },
  { rect: { x: 300, y: 200, width: 400, height: 10 }, blocking: true, color: GRAY },
  { rect: { x: 250, y: 300, width: 100, height: 10 }, blocking: true, color: GRAY },
  { rect: { x: 650, y: 300, width: 100, height: 10 }, blocking: true, color: GRAY },
]

const camera = {
  target: { x: player.position.x, y: player.position.y },
  offset: { x: screenWidth / 2, y: screenHeight / 2 },
  rotation: 0, zoom: 1
}

const cameraDescriptions = [
  'Follow player center',
  'Follow player center, but clamp to map edges',
  'Follow player center; smoothed',
  'Follow player center horizontally; update player center vertically after landing',
  'Player push camera on getting too close to screen edge',
]

let cameraOption = 0
let eveningOut = false, evenOutTarget = 0, evenOutSpeed = 700
const smoothMinSpeed = 30, smoothMinEffectLength = 10, smoothFractionSpeed = 0.8
const bbox = { x: 0.2, y: 0.2 }

function updatePlayer(delta) {
  if (IsKeyDown(KEY_LEFT)) player.position.x -= PLAYER_HOR_SPD * delta
  if (IsKeyDown(KEY_RIGHT)) player.position.x += PLAYER_HOR_SPD * delta
  if (IsKeyDown(KEY_SPACE) && player.canJump) { player.speed = -PLAYER_JUMP_SPD; player.canJump = false }

  let hitObstacle = false
  for (const ei of envItems) {
    if (ei.blocking &&
      ei.rect.x <= player.position.x && ei.rect.x + ei.rect.width >= player.position.x &&
      ei.rect.y >= player.position.y && ei.rect.y <= player.position.y + player.speed * delta) {
      hitObstacle = true
      player.speed = 0
      player.position.y = ei.rect.y
      break
    }
  }
  if (!hitObstacle) { player.position.y += player.speed * delta; player.speed += G * delta; player.canJump = false }
  else player.canJump = true
}

function updateCamera(delta) {
  switch (cameraOption) {
    case 0:
      camera.offset = { x: screenWidth / 2, y: screenHeight / 2 }
      camera.target = { x: player.position.x, y: player.position.y }
      break
    case 1: {
      camera.target = { x: player.position.x, y: player.position.y }
      camera.offset = { x: screenWidth / 2, y: screenHeight / 2 }
      let minX = 1000, minY = 1000, maxX = -1000, maxY = -1000
      for (const ei of envItems) {
        minX = Math.min(ei.rect.x, minX); maxX = Math.max(ei.rect.x + ei.rect.width, maxX)
        minY = Math.min(ei.rect.y, minY); maxY = Math.max(ei.rect.y + ei.rect.height, maxY)
      }
      const max = GetWorldToScreen2D({ x: maxX, y: maxY }, camera)
      const min = GetWorldToScreen2D({ x: minX, y: minY }, camera)
      if (max.x < screenWidth) camera.offset.x = screenWidth - (max.x - screenWidth / 2)
      if (max.y < screenHeight) camera.offset.y = screenHeight - (max.y - screenHeight / 2)
      if (min.x > 0) camera.offset.x = screenWidth / 2 - min.x
      if (min.y > 0) camera.offset.y = screenHeight / 2 - min.y
      break
    }
    case 2: {
      camera.offset = { x: screenWidth / 2, y: screenHeight / 2 }
      const diff = Vector2Subtract(player.position, camera.target)
      const length = Vector2Length(diff)
      if (length > smoothMinEffectLength) {
        const speed = Math.max(smoothFractionSpeed * length, smoothMinSpeed)
        camera.target = Vector2Add(camera.target, Vector2Scale(diff, speed * delta / length))
      }
      break
    }
    case 3:
      camera.offset = { x: screenWidth / 2, y: screenHeight / 2 }
      camera.target.x = player.position.x
      if (eveningOut) {
        if (evenOutTarget > camera.target.y) {
          camera.target.y += evenOutSpeed * delta
          if (camera.target.y > evenOutTarget) { camera.target.y = evenOutTarget; eveningOut = false }
        } else {
          camera.target.y -= evenOutSpeed * delta
          if (camera.target.y < evenOutTarget) { camera.target.y = evenOutTarget; eveningOut = false }
        }
      } else {
        if (player.canJump && player.speed === 0 && player.position.y !== camera.target.y) {
          eveningOut = true; evenOutTarget = player.position.y
        }
      }
      break
    case 4: {
      const bboxWorldMin = GetScreenToWorld2D({ x: (1 - bbox.x) * 0.5 * screenWidth, y: (1 - bbox.y) * 0.5 * screenHeight }, camera)
      const bboxWorldMax = GetScreenToWorld2D({ x: (1 + bbox.x) * 0.5 * screenWidth, y: (1 + bbox.y) * 0.5 * screenHeight }, camera)
      camera.offset = { x: (1 - bbox.x) * 0.5 * screenWidth, y: (1 - bbox.y) * 0.5 * screenHeight }
      if (player.position.x < bboxWorldMin.x) camera.target.x = player.position.x
      if (player.position.y < bboxWorldMin.y) camera.target.y = player.position.y
      if (player.position.x > bboxWorldMax.x) camera.target.x = bboxWorldMin.x + (player.position.x - bboxWorldMax.x)
      if (player.position.y > bboxWorldMax.y) camera.target.y = bboxWorldMin.y + (player.position.y - bboxWorldMax.y)
      break
    }
  }
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const delta = GetFrameTime()
  updatePlayer(delta)

  camera.zoom += GetMouseWheelMove() * 0.05
  if (camera.zoom > 3) camera.zoom = 3
  if (camera.zoom < 0.25) camera.zoom = 0.25

  if (IsKeyPressed(KEY_R)) { camera.zoom = 1; player.position = { x: 400, y: 280 } }
  if (IsKeyPressed(KEY_C)) cameraOption = (cameraOption + 1) % cameraDescriptions.length

  updateCamera(delta)

  BeginDrawing()
  ClearBackground(LIGHTGRAY)
  BeginMode2D(camera)
  for (const ei of envItems) DrawRectangleRec(ei.rect, ei.color)
  DrawRectangleRec({ x: player.position.x - 20, y: player.position.y - 40, width: 40, height: 40 }, RED)
  DrawCircleV(player.position, 5, GOLD)
  EndMode2D()

  DrawText('Controls:', 20, 20, 10, BLACK)
  DrawText('- Right/Left to move', 40, 40, 10, DARKGRAY)
  DrawText('- Space to jump', 40, 60, 10, DARKGRAY)
  DrawText('- Mouse Wheel to Zoom in-out', 40, 80, 10, DARKGRAY)
  DrawText('- R to reset position + zoom', 40, 100, 10, DARKGRAY)
  DrawText('- C to change camera mode', 40, 120, 10, DARKGRAY)
  DrawText('Current camera mode:', 20, 140, 10, BLACK)
  DrawText(cameraDescriptions[cameraOption], 40, 160, 10, DARKGRAY)
  EndDrawing()
}

CloseWindow()
