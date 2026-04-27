import { readFileSync, writeFileSync } from 'node:fs'
import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText,
  GetRandomValue, IsKeyPressed,
  TextFormat,
  RAYWHITE, MAROON, BLACK, LIGHTGRAY, LIME,
  KEY_R, KEY_ENTER, KEY_SPACE,
} from '../../lib/index.js'

const STORAGE_DATA_FILE = 'storage.data'
const STORAGE_POSITION_SCORE = 0
const STORAGE_POSITION_HISCORE = 1

function saveStorageValue(position, value) {
  let buf
  try { buf = readFileSync(STORAGE_DATA_FILE) } catch { buf = Buffer.alloc(0) }
  const needed = (position + 1) * 4
  if (buf.length < needed) {
    const expanded = Buffer.alloc(needed)
    buf.copy(expanded)
    buf = expanded
  }
  buf.writeInt32LE(value, position * 4)
  writeFileSync(STORAGE_DATA_FILE, buf)
}

function loadStorageValue(position) {
  try {
    const buf = readFileSync(STORAGE_DATA_FILE)
    if (buf.length < (position + 1) * 4) return 0
    return buf.readInt32LE(position * 4)
  } catch { return 0 }
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - storage values')

let score = 0
let hiscore = 0
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_R)) {
    score = GetRandomValue(1000, 2000)
    hiscore = GetRandomValue(2000, 4000)
  }

  if (IsKeyPressed(KEY_ENTER)) {
    saveStorageValue(STORAGE_POSITION_SCORE, score)
    saveStorageValue(STORAGE_POSITION_HISCORE, hiscore)
  } else if (IsKeyPressed(KEY_SPACE)) {
    score = loadStorageValue(STORAGE_POSITION_SCORE)
    hiscore = loadStorageValue(STORAGE_POSITION_HISCORE)
  }

  framesCounter++

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText(TextFormat('SCORE: %i', score), 280, 130, 40, MAROON)
  DrawText(TextFormat('HI-SCORE: %i', hiscore), 210, 200, 50, BLACK)
  DrawText(TextFormat('frames: %i', framesCounter), 10, 10, 20, LIME)
  DrawText('Press R to generate random numbers', 220, 40, 20, LIGHTGRAY)
  DrawText('Press ENTER to SAVE values', 250, 310, 20, LIGHTGRAY)
  DrawText('Press SPACE to LOAD values', 252, 350, 20, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
