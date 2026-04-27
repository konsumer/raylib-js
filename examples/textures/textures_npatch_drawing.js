import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture, DrawRectangleLines, DrawTextureNPatch,
  LoadTexture, UnloadTexture,
  GetMousePosition,
  RAYWHITE, WHITE, BLUE, DARKGRAY,
  NPATCH_NINE_PATCH, NPATCH_THREE_PATCH_HORIZONTAL, NPATCH_THREE_PATCH_VERTICAL,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - npatch drawing')

const nPatchTexture = LoadTexture('resources/ninepatch_button.png')

let dstRec1 = { x: 480, y: 160, width: 32, height: 32 }
let dstRec2 = { x: 160, y: 160, width: 32, height: 32 }
let dstRecH = { x: 160, y: 93, width: 32, height: 32 }
let dstRecV = { x: 92, y: 160, width: 32, height: 32 }

const ninePatchInfo1 = { source: { x: 0, y: 0, width: 64, height: 64 }, left: 12, top: 40, right: 12, bottom: 12, layout: NPATCH_NINE_PATCH }
const ninePatchInfo2 = { source: { x: 0, y: 128, width: 64, height: 64 }, left: 16, top: 16, right: 16, bottom: 16, layout: NPATCH_NINE_PATCH }
const h3PatchInfo = { source: { x: 0, y: 64, width: 64, height: 64 }, left: 8, top: 8, right: 8, bottom: 8, layout: NPATCH_THREE_PATCH_HORIZONTAL }
const v3PatchInfo = { source: { x: 0, y: 192, width: 64, height: 64 }, left: 6, top: 6, right: 6, bottom: 6, layout: NPATCH_THREE_PATCH_VERTICAL }

const origin = { x: 0, y: 0 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mousePosition = GetMousePosition()

  dstRec1 = { ...dstRec1, width: Math.max(1, Math.min(300, mousePosition.x - dstRec1.x)), height: Math.max(1, mousePosition.y - dstRec1.y) }
  dstRec2 = { ...dstRec2, width: Math.max(1, Math.min(300, mousePosition.x - dstRec2.x)), height: Math.max(1, mousePosition.y - dstRec2.y) }
  dstRecH = { ...dstRecH, width: Math.max(1, mousePosition.x - dstRecH.x) }
  dstRecV = { ...dstRecV, height: Math.max(1, mousePosition.y - dstRecV.y) }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTextureNPatch(nPatchTexture, ninePatchInfo2, dstRec2, origin, 0, WHITE)
  DrawTextureNPatch(nPatchTexture, ninePatchInfo1, dstRec1, origin, 0, WHITE)
  DrawTextureNPatch(nPatchTexture, h3PatchInfo, dstRecH, origin, 0, WHITE)
  DrawTextureNPatch(nPatchTexture, v3PatchInfo, dstRecV, origin, 0, WHITE)
  DrawRectangleLines(5, 88, 74, 266, BLUE)
  DrawTexture(nPatchTexture, 10, 93, WHITE)
  DrawText('TEXTURE', 15, 360, 10, DARKGRAY)
  DrawText('Move the mouse to stretch or shrink the n-patches', 10, 20, 20, DARKGRAY)
  EndDrawing()
}

UnloadTexture(nPatchTexture)
CloseWindow()
