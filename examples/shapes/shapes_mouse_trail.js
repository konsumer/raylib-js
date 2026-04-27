import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, Fade,
  GetMousePosition,
  BLACK, WHITE, SKYBLUE, LIGHTGRAY,
} from '../../lib/index.js'

const MAX_TRAIL_LENGTH = 30
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - mouse trail')

const trailPositions = new Array(MAX_TRAIL_LENGTH).fill(null).map(() => ({ x: 0, y: 0 }))

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mousePosition = GetMousePosition()

  for (let i = MAX_TRAIL_LENGTH - 1; i > 0; i--) {
    trailPositions[i] = { ...trailPositions[i - 1] }
  }
  trailPositions[0] = mousePosition

  BeginDrawing()
  ClearBackground(BLACK)

  for (let i = 0; i < MAX_TRAIL_LENGTH; i++) {
    if (trailPositions[i].x !== 0 || trailPositions[i].y !== 0) {
      const ratio = (MAX_TRAIL_LENGTH - i) / MAX_TRAIL_LENGTH
      DrawCircleV(trailPositions[i], 15 * ratio, Fade(SKYBLUE, ratio * 0.5 + 0.5))
    }
  }
  DrawCircleV(mousePosition, 15, WHITE)
  DrawText('Move the mouse to see the trail effect!', 10, screenHeight - 30, 20, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
