import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode2D, EndMode2D,
  DrawText, DrawRectangle, DrawRectangleLines, DrawRectangleRec, DrawCircle, DrawTriangle, Fade,
  LoadAutomationEventList, UnloadAutomationEventList, ExportAutomationEventList,
  SetAutomationEventList, SetAutomationEventBaseFrame,
  StartAutomationEventRecording, StopAutomationEventRecording,
  GetFrameTime, GetMouseWheelMove, GetWorldToScreen2D,
  IsKeyPressed, IsKeyDown,
  TextFormat,
  LIGHTGRAY, GRAY, RED, SKYBLUE, BLUE, BLACK, DARKGRAY, MAROON, LIME, DARKGREEN,
  KEY_LEFT, KEY_RIGHT, KEY_SPACE, KEY_R, KEY_S,
} from '../../lib/index.js'

const G = 400, PLAYER_JUMP_SPD = 350, PLAYER_HOR_SPD = 200

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - automation events')

const player = { position: { x: 400, y: 280 }, speed: 0, canJump: false }
const envElements = [
  { rect: { x: 0, y: 0, width: 1000, height: 400 }, blocking: false, color: LIGHTGRAY },
  { rect: { x: 0, y: 400, width: 1000, height: 200 }, blocking: true, color: GRAY },
  { rect: { x: 300, y: 200, width: 400, height: 10 }, blocking: true, color: GRAY },
  { rect: { x: 250, y: 300, width: 100, height: 10 }, blocking: true, color: GRAY },
  { rect: { x: 650, y: 300, width: 100, height: 10 }, blocking: true, color: GRAY },
]

const camera = { target: { x: player.position.x, y: player.position.y }, offset: { x: screenWidth / 2, y: screenHeight / 2 }, rotation: 0, zoom: 1 }

const aelist = LoadAutomationEventList(0)
SetAutomationEventList(aelist)
let eventRecording = false
let frameCounter = 0

function updatePlayer(delta) {
  if (IsKeyDown(KEY_LEFT)) player.position.x -= PLAYER_HOR_SPD * delta
  if (IsKeyDown(KEY_RIGHT)) player.position.x += PLAYER_HOR_SPD * delta
  if (IsKeyDown(KEY_SPACE) && player.canJump) { player.speed = -PLAYER_JUMP_SPD; player.canJump = false }

  let hit = false
  for (const ei of envElements) {
    if (ei.blocking && ei.rect.x <= player.position.x && ei.rect.x + ei.rect.width >= player.position.x &&
      ei.rect.y >= player.position.y && ei.rect.y <= player.position.y + player.speed * delta) {
      hit = true; player.speed = 0; player.position.y = ei.rect.y; break
    }
  }
  if (!hit) { player.position.y += player.speed * delta; player.speed += G * delta; player.canJump = false }
  else player.canJump = true
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const delta = 0.015

  if (IsKeyPressed(KEY_R)) {
    player.position = { x: 400, y: 280 }; player.speed = 0; player.canJump = false
    camera.zoom = 1; camera.rotation = 0
  }

  updatePlayer(delta)

  camera.target = { x: player.position.x, y: player.position.y }
  camera.offset = { x: screenWidth / 2, y: screenHeight / 2 }
  camera.zoom = Math.max(0.25, Math.min(3, camera.zoom + GetMouseWheelMove() * 0.05))

  let minX = 1000, minY = 1000, maxX = -1000, maxY = -1000
  for (const ei of envElements) {
    minX = Math.min(ei.rect.x, minX); maxX = Math.max(ei.rect.x + ei.rect.width, maxX)
    minY = Math.min(ei.rect.y, minY); maxY = Math.max(ei.rect.y + ei.rect.height, maxY)
  }
  const max = GetWorldToScreen2D({ x: maxX, y: maxY }, camera)
  const min = GetWorldToScreen2D({ x: minX, y: minY }, camera)
  if (max.x < screenWidth) camera.offset.x = screenWidth - (max.x - screenWidth / 2)
  if (max.y < screenHeight) camera.offset.y = screenHeight - (max.y - screenHeight / 2)
  if (min.x > 0) camera.offset.x = screenWidth / 2 - min.x
  if (min.y > 0) camera.offset.y = screenHeight / 2 - min.y

  if (IsKeyPressed(KEY_S)) {
    if (eventRecording) {
      StopAutomationEventRecording()
      eventRecording = false
      ExportAutomationEventList(aelist, 'automation.rae')
    } else {
      SetAutomationEventBaseFrame(180)
      StartAutomationEventRecording()
      eventRecording = true
    }
  }

  if (eventRecording) frameCounter++
  else frameCounter = 0

  BeginDrawing()
  ClearBackground(LIGHTGRAY)
  BeginMode2D(camera)
  for (const ei of envElements) DrawRectangleRec(ei.rect, ei.color)
  DrawRectangleRec({ x: player.position.x - 20, y: player.position.y - 40, width: 40, height: 40 }, RED)
  EndMode2D()

  DrawRectangle(10, 10, 290, 145, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(10, 10, 290, 145, Fade(BLUE, 0.8))
  DrawText('Controls:', 20, 20, 10, BLACK)
  DrawText('- RIGHT | LEFT: Player movement', 30, 40, 10, DARKGRAY)
  DrawText('- SPACE: Player jump', 30, 60, 10, DARKGRAY)
  DrawText('- R: Reset game state', 30, 80, 10, DARKGRAY)
  DrawText('- S: START/STOP RECORDING INPUT EVENTS', 30, 110, 10, BLACK)

  if (eventRecording) {
    DrawRectangle(10, 160, 290, 30, Fade(RED, 0.3))
    DrawRectangleLines(10, 160, 290, 30, Fade(MAROON, 0.8))
    DrawCircle(30, 175, 10, MAROON)
    if ((frameCounter / 15 | 0) % 2 === 1) DrawText('RECORDING EVENTS...', 50, 170, 10, MAROON)
  }
  EndDrawing()
}

UnloadAutomationEventList(aelist)
CloseWindow()
