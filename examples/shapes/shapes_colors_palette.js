import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleRec, DrawRectangleLinesEx,
  GetMousePosition, CheckCollisionPointRec, Fade,
  MeasureText, IsKeyDown,
  RAYWHITE, BLACK, GRAY,
  DARKGRAY, MAROON, ORANGE, DARKGREEN, DARKBLUE, DARKPURPLE, DARKBROWN,
  RED, GOLD, LIME, BLUE, VIOLET, BROWN, LIGHTGRAY, PINK, YELLOW,
  GREEN, SKYBLUE, PURPLE, BEIGE, GetScreenWidth, GetScreenHeight,
  KEY_SPACE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - colors palette')

const colors = [
  DARKGRAY, MAROON, ORANGE, DARKGREEN, DARKBLUE, DARKPURPLE, DARKBROWN,
  GRAY, RED, GOLD, LIME, BLUE, VIOLET, BROWN, LIGHTGRAY, PINK, YELLOW,
  GREEN, SKYBLUE, PURPLE, BEIGE,
]
const colorNames = [
  'DARKGRAY', 'MAROON', 'ORANGE', 'DARKGREEN', 'DARKBLUE', 'DARKPURPLE',
  'DARKBROWN', 'GRAY', 'RED', 'GOLD', 'LIME', 'BLUE', 'VIOLET', 'BROWN',
  'LIGHTGRAY', 'PINK', 'YELLOW', 'GREEN', 'SKYBLUE', 'PURPLE', 'BEIGE',
]
const colorsRecs = colors.map((_, i) => ({
  x: 20 + 100 * (i % 7) + 10 * (i % 7),
  y: 80 + 100 * Math.floor(i / 7) + 10 * Math.floor(i / 7),
  width: 100,
  height: 100,
}))
const colorState = new Array(colors.length).fill(0)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouse = GetMousePosition()
  for (let i = 0; i < colors.length; i++) {
    colorState[i] = CheckCollisionPointRec(mouse, colorsRecs[i]) ? 1 : 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('raylib colors palette', 28, 42, 20, BLACK)
  DrawText('press SPACE to see all colors', GetScreenWidth() - 180, GetScreenHeight() - 40, 10, GRAY)

  for (let i = 0; i < colors.length; i++) {
    DrawRectangleRec(colorsRecs[i], Fade(colors[i], colorState[i] ? 0.6 : 1.0))
    if (IsKeyDown(KEY_SPACE) || colorState[i]) {
      DrawRectangleRec(
        { x: colorsRecs[i].x, y: colorsRecs[i].y + colorsRecs[i].height - 26, width: colorsRecs[i].width, height: 20 },
        BLACK
      )
      DrawRectangleLinesEx(colorsRecs[i], 6, Fade(BLACK, 0.3))
      DrawText(
        colorNames[i],
        colorsRecs[i].x + colorsRecs[i].width - MeasureText(colorNames[i], 10) - 12,
        colorsRecs[i].y + colorsRecs[i].height - 20,
        10,
        colors[i]
      )
    }
  }
  EndDrawing()
}

CloseWindow()
