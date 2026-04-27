import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleRec, DrawFPS,
  GetMouseX, GetMouseY, GetScreenWidth, GetScreenHeight,
  CheckCollisionRecs, GetCollisionRec,
  IsKeyPressed, MeasureText, TextFormat,
  RAYWHITE, BLACK, GOLD, BLUE, LIME, RED, LIGHTGRAY,
  KEY_SPACE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - collision area')

let boxA = { x: 10, y: GetScreenHeight() / 2 - 50, width: 200, height: 100 }
let boxASpeedX = 4
let boxB = { x: GetScreenWidth() / 2 - 30, y: GetScreenHeight() / 2 - 30, width: 60, height: 60 }
let boxCollision = { x: 0, y: 0, width: 0, height: 0 }
const screenUpperLimit = 40
let pause = false
let collision = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (!pause) boxA.x += boxASpeedX
  if ((boxA.x + boxA.width) >= GetScreenWidth() || boxA.x <= 0) boxASpeedX *= -1

  boxB.x = GetMouseX() - boxB.width / 2
  boxB.y = GetMouseY() - boxB.height / 2

  if ((boxB.x + boxB.width) >= GetScreenWidth()) boxB.x = GetScreenWidth() - boxB.width
  else if (boxB.x <= 0) boxB.x = 0
  if ((boxB.y + boxB.height) >= GetScreenHeight()) boxB.y = GetScreenHeight() - boxB.height
  else if (boxB.y <= screenUpperLimit) boxB.y = screenUpperLimit

  collision = CheckCollisionRecs(boxA, boxB)
  if (collision) boxCollision = GetCollisionRec(boxA, boxB)
  if (IsKeyPressed(KEY_SPACE)) pause = !pause

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawRectangleRec({ x: 0, y: 0, width: screenWidth, height: screenUpperLimit }, collision ? RED : BLACK)
  DrawRectangleRec(boxA, GOLD)
  DrawRectangleRec(boxB, BLUE)

  if (collision) {
    DrawRectangleRec(boxCollision, LIME)
    DrawText('COLLISION!', GetScreenWidth() / 2 - MeasureText('COLLISION!', 20) / 2, screenUpperLimit / 2 - 10, 20, BLACK)
    DrawText(
      TextFormat('Collision Area: %i', Math.floor(boxCollision.width) * Math.floor(boxCollision.height)),
      GetScreenWidth() / 2 - 100, screenUpperLimit + 10, 20, BLACK
    )
  }

  DrawText('Press SPACE to PAUSE/RESUME', 20, screenHeight - 35, 20, LIGHTGRAY)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
