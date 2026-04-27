import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawText, DrawRectangle, DrawRectangleLines, DrawPlane, DrawCube, DrawCubeWires, Fade,
  UpdateCamera,
  GetRandomValue,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, LIGHTGRAY, BLUE, LIME, GOLD, MAROON, PURPLE, DARKPURPLE, SKYBLUE, BLACK,
  CAMERA_FREE, CAMERA_FIRST_PERSON, CAMERA_THIRD_PERSON, CAMERA_ORBITAL,
  CAMERA_PERSPECTIVE, CAMERA_ORTHOGRAPHIC,
  KEY_ONE, KEY_TWO, KEY_THREE, KEY_FOUR, KEY_P,
} from '../../lib/index.js'

const MAX_COLUMNS = 20
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d camera first person')

const camera = {
  position: { x: 0, y: 2, z: 4 },
  target: { x: 0, y: 2, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 60,
  projection: CAMERA_PERSPECTIVE,
}

let cameraMode = CAMERA_FIRST_PERSON

const heights = Array.from({ length: MAX_COLUMNS }, () => GetRandomValue(1, 12))
const positions = heights.map(h => ({
  x: GetRandomValue(-15, 15), y: h / 2, z: GetRandomValue(-15, 15)
}))
const colors = Array.from({ length: MAX_COLUMNS }, () => ({
  r: GetRandomValue(20, 255), g: GetRandomValue(10, 55), b: 30, a: 255
}))

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_ONE)) { cameraMode = CAMERA_FREE; camera.up = { x: 0, y: 1, z: 0 } }
  if (IsKeyPressed(KEY_TWO)) { cameraMode = CAMERA_FIRST_PERSON; camera.up = { x: 0, y: 1, z: 0 } }
  if (IsKeyPressed(KEY_THREE)) { cameraMode = CAMERA_THIRD_PERSON; camera.up = { x: 0, y: 1, z: 0 } }
  if (IsKeyPressed(KEY_FOUR)) { cameraMode = CAMERA_ORBITAL; camera.up = { x: 0, y: 1, z: 0 } }

  if (IsKeyPressed(KEY_P)) {
    if (camera.projection === CAMERA_PERSPECTIVE) {
      cameraMode = CAMERA_THIRD_PERSON
      camera.position = { x: 0, y: 2, z: -100 }
      camera.target = { x: 0, y: 2, z: 0 }
      camera.up = { x: 0, y: 1, z: 0 }
      camera.projection = CAMERA_ORTHOGRAPHIC
      camera.fovy = 20
    } else {
      cameraMode = CAMERA_THIRD_PERSON
      camera.position = { x: 0, y: 2, z: 10 }
      camera.target = { x: 0, y: 2, z: 0 }
      camera.up = { x: 0, y: 1, z: 0 }
      camera.projection = CAMERA_PERSPECTIVE
      camera.fovy = 60
    }
  }

  UpdateCamera(camera, cameraMode)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  BeginMode3D(camera)
  DrawPlane({ x: 0, y: 0, z: 0 }, { x: 32, y: 32 }, LIGHTGRAY)
  DrawCube({ x: -16, y: 2.5, z: 0 }, 1, 5, 32, BLUE)
  DrawCube({ x: 16, y: 2.5, z: 0 }, 1, 5, 32, LIME)
  DrawCube({ x: 0, y: 2.5, z: 16 }, 32, 5, 1, GOLD)
  for (let i = 0; i < MAX_COLUMNS; i++) {
    DrawCube(positions[i], 2, heights[i], 2, colors[i])
    DrawCubeWires(positions[i], 2, heights[i], 2, MAROON)
  }
  if (cameraMode === CAMERA_THIRD_PERSON) {
    DrawCube(camera.target, 0.5, 0.5, 0.5, PURPLE)
    DrawCubeWires(camera.target, 0.5, 0.5, 0.5, DARKPURPLE)
  }
  EndMode3D()

  DrawRectangle(5, 5, 330, 100, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(5, 5, 330, 100, BLUE)
  DrawText('Camera controls:', 15, 15, 10, BLACK)
  DrawText('- Move keys: W, A, S, D, Space, Left-Ctrl', 15, 30, 10, BLACK)
  DrawText('- Look around: arrow keys or mouse', 15, 45, 10, BLACK)
  DrawText('- Camera mode keys: 1, 2, 3, 4', 15, 60, 10, BLACK)
  DrawText('- Zoom keys: num-plus, num-minus or mouse scroll', 15, 75, 10, BLACK)
  DrawText('- Camera projection key: P', 15, 90, 10, BLACK)

  DrawRectangle(600, 5, 195, 100, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(600, 5, 195, 100, BLUE)
  DrawText('Camera status:', 610, 15, 10, BLACK)
  const modeName = cameraMode === CAMERA_FREE ? 'FREE' : cameraMode === CAMERA_FIRST_PERSON ? 'FIRST_PERSON' :
    cameraMode === CAMERA_THIRD_PERSON ? 'THIRD_PERSON' : cameraMode === CAMERA_ORBITAL ? 'ORBITAL' : 'CUSTOM'
  const projName = camera.projection === CAMERA_PERSPECTIVE ? 'PERSPECTIVE' : camera.projection === CAMERA_ORTHOGRAPHIC ? 'ORTHOGRAPHIC' : 'CUSTOM'
  DrawText(TextFormat('- Mode: %s', modeName), 610, 30, 10, BLACK)
  DrawText(TextFormat('- Projection: %s', projName), 610, 45, 10, BLACK)
  DrawText(TextFormat('- Position: (%06.3f, %06.3f, %06.3f)', camera.position.x, camera.position.y, camera.position.z), 610, 60, 10, BLACK)
  DrawText(TextFormat('- Target: (%06.3f, %06.3f, %06.3f)', camera.target.x, camera.target.y, camera.target.z), 610, 75, 10, BLACK)
  DrawText(TextFormat('- Up: (%06.3f, %06.3f, %06.3f)', camera.up.x, camera.up.y, camera.up.z), 610, 90, 10, BLACK)
  EndDrawing()
}

CloseWindow()
