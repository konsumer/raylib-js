import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  GetWorkingDirectory, GetPrevDirectoryPath,
  LoadDirectoryFiles, UnloadDirectoryFiles,
  GuiButton, GuiLabel, GuiListView, GuiSetStyle,
  DEFAULT, TEXT_SIZE, LISTVIEW, TEXT_ALIGNMENT, TEXT_PADDING, TEXT_ALIGN_LEFT,
  RAYWHITE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - directory files')

let directory = GetWorkingDirectory()
let files = LoadDirectoryFiles(directory)
const scrollIndex = new Int32Array(1)
const active = new Int32Array([-1])

GuiSetStyle(DEFAULT, TEXT_SIZE, 20)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (GuiButton({ x: 40, y: 10, width: 48, height: 28 }, '<')) {
    UnloadDirectoryFiles(files)
    directory = GetPrevDirectoryPath(directory)
    files = LoadDirectoryFiles(directory)
    scrollIndex[0] = 0
    active[0] = -1
  }

  GuiLabel({ x: 96, y: 10, width: 700, height: 28 }, directory)

  GuiSetStyle(LISTVIEW, TEXT_ALIGNMENT, TEXT_ALIGN_LEFT)
  GuiSetStyle(LISTVIEW, TEXT_PADDING, 40)

  const items = files.paths.join(';')
  GuiListView({ x: 0, y: 50, width: screenWidth, height: screenHeight - 50 }, items, scrollIndex, active)

  EndDrawing()
}

UnloadDirectoryFiles(files)
CloseWindow()
