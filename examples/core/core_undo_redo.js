import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLines,
  GetRandomValue, IsKeyPressed, IsKeyDown,
  TextFormat,
  RAYWHITE, RED, BLACK, GRAY, LIGHTGRAY, SKYBLUE, BLUE, GREEN, LIME, GOLD, ORANGE, DARKGRAY,
  KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN, KEY_SPACE, KEY_Z, KEY_LEFT_CONTROL,
} from '../../lib/index.js'

const MAX_UNDO_STATES = 26
const GRID_CELL_SIZE = 24
const MAX_GRID_CELLS_X = 30
const MAX_GRID_CELLS_Y = 13

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - undo redo')

let currentUndoIndex = 0, firstUndoIndex = 0, lastUndoIndex = 0, undoFrameCounter = 0
const undoInfoPos = { x: 110, y: 400 }
const player = { cell: { x: 10, y: 10 }, color: { r: 255, g: 0, b: 0, a: 255 } }
const states = Array.from({ length: MAX_UNDO_STATES }, () => ({ cell: { x: 10, y: 10 }, color: { r: 255, g: 0, b: 0, a: 255 } }))
const gridPosition = { x: 40, y: 60 }

function statesEqual(a, b) {
  return a.cell.x === b.cell.x && a.cell.y === b.cell.y &&
    a.color.r === b.color.r && a.color.g === b.color.g && a.color.b === b.color.b
}
function copyState(src, dst) {
  dst.cell.x = src.cell.x; dst.cell.y = src.cell.y
  dst.color.r = src.color.r; dst.color.g = src.color.g; dst.color.b = src.color.b; dst.color.a = src.color.a
}

function drawUndoBuffer(pos, first, last, current, slotSize) {
  DrawRectangle(pos.x + 8 + slotSize * current | 0, pos.y - 10 | 0, 8, 8, RED)
  DrawRectangleLines(pos.x + 2 + slotSize * first | 0, pos.y + 27 | 0, 8, 8, BLACK)
  DrawRectangle(pos.x + 14 + slotSize * last | 0, pos.y + 27 | 0, 8, 8, BLACK)

  for (let i = 0; i < MAX_UNDO_STATES; i++) {
    DrawRectangle(pos.x + slotSize * i | 0, pos.y | 0, slotSize, slotSize, LIGHTGRAY)
    DrawRectangleLines(pos.x + slotSize * i | 0, pos.y | 0, slotSize, slotSize, GRAY)
  }

  function drawRange(from, to, fill, outline) {
    for (let i = from; i <= to; i++) {
      DrawRectangle(pos.x + slotSize * i | 0, pos.y | 0, slotSize, slotSize, fill)
      DrawRectangleLines(pos.x + slotSize * i | 0, pos.y | 0, slotSize, slotSize, outline)
    }
  }
  if (first <= last) drawRange(first, last, SKYBLUE, BLUE)
  else { drawRange(first, MAX_UNDO_STATES - 1, SKYBLUE, BLUE); drawRange(0, last, SKYBLUE, BLUE) }

  if (first < current) drawRange(first, current - 1, GREEN, LIME)
  else if (current < first) { drawRange(first, MAX_UNDO_STATES - 1, GREEN, LIME); drawRange(0, current - 1, GREEN, LIME) }

  DrawRectangle(pos.x + slotSize * current | 0, pos.y | 0, slotSize, slotSize, GOLD)
  DrawRectangleLines(pos.x + slotSize * current | 0, pos.y | 0, slotSize, slotSize, ORANGE)
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_RIGHT)) player.cell.x++
  else if (IsKeyPressed(KEY_LEFT)) player.cell.x--
  else if (IsKeyPressed(KEY_UP)) player.cell.y--
  else if (IsKeyPressed(KEY_DOWN)) player.cell.y++

  if (player.cell.x < 0) player.cell.x = 0
  if (player.cell.x >= MAX_GRID_CELLS_X) player.cell.x = MAX_GRID_CELLS_X - 1
  if (player.cell.y < 0) player.cell.y = 0
  if (player.cell.y >= MAX_GRID_CELLS_Y) player.cell.y = MAX_GRID_CELLS_Y - 1

  if (IsKeyPressed(KEY_SPACE)) {
    player.color = { r: GetRandomValue(20, 255), g: GetRandomValue(20, 220), b: GetRandomValue(20, 240), a: 255 }
  }

  undoFrameCounter++
  if (undoFrameCounter >= 2) {
    if (!statesEqual(states[currentUndoIndex], player)) {
      currentUndoIndex = (currentUndoIndex + 1) % MAX_UNDO_STATES
      if (currentUndoIndex === firstUndoIndex) firstUndoIndex = (firstUndoIndex + 1) % MAX_UNDO_STATES
      copyState(player, states[currentUndoIndex])
      lastUndoIndex = currentUndoIndex
    }
    undoFrameCounter = 0
  }

  if (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyPressed(KEY_Z)) {
    if (currentUndoIndex !== firstUndoIndex) {
      currentUndoIndex = (currentUndoIndex + MAX_UNDO_STATES - 1) % MAX_UNDO_STATES
      copyState(states[currentUndoIndex], player)
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let x = 0; x < MAX_GRID_CELLS_X; x++) {
    for (let y = 0; y < MAX_GRID_CELLS_Y; y++) {
      DrawRectangleLines(gridPosition.x + GRID_CELL_SIZE * x | 0, gridPosition.y + GRID_CELL_SIZE * y | 0, GRID_CELL_SIZE, GRID_CELL_SIZE, LIGHTGRAY)
    }
  }
  DrawRectangle(gridPosition.x + GRID_CELL_SIZE * player.cell.x | 0, gridPosition.y + GRID_CELL_SIZE * player.cell.y | 0, GRID_CELL_SIZE, GRID_CELL_SIZE, player.color)

  DrawText('Move with arrow keys, SPACE to change color, CTRL+Z to undo', 10, 10, 16, DARKGRAY)
  drawUndoBuffer(undoInfoPos, firstUndoIndex, lastUndoIndex, currentUndoIndex, 20)
  DrawText(TextFormat('Undo count: %i', MAX_UNDO_STATES), 10, 380, 16, DARKGRAY)
  EndDrawing()
}

CloseWindow()
