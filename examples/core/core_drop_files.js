import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle,
  IsFileDropped, LoadDroppedFiles, UnloadDroppedFiles,
  Fade,
  RAYWHITE, LIGHTGRAY, DARKGRAY, GRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - drop files')

const filePaths = []

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsFileDropped()) {
    const dropped = LoadDroppedFiles()
    for (const p of dropped.paths) {
      if (filePaths.length < 4096) filePaths.push(p)
    }
    UnloadDroppedFiles(dropped)
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (filePaths.length === 0) {
    DrawText('Drop your files to this window!', 100, 40, 20, DARKGRAY)
  } else {
    DrawText('Dropped files:', 100, 40, 20, DARKGRAY)
    for (let i = 0; i < filePaths.length; i++) {
      const c = i % 2 === 0 ? Fade(LIGHTGRAY, 0.5) : Fade(LIGHTGRAY, 0.3)
      DrawRectangle(0, 85 + 40 * i, screenWidth, 40, c)
      DrawText(filePaths[i], 120, 100 + 40 * i, 10, GRAY)
    }
    DrawText('Drop new files...', 100, 110 + 40 * filePaths.length, 20, DARKGRAY)
  }
  EndDrawing()
}

CloseWindow()
