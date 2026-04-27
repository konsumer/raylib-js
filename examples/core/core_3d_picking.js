import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawCube, DrawCubeWires, DrawGrid, DrawText, DrawRay, DrawFPS,
  UpdateCamera, DisableCursor, EnableCursor, IsCursorHidden,
  GetMousePosition, IsMouseButtonPressed,
  GetScreenToWorldRay, GetRayCollisionBox, MeasureText,
  RAYWHITE, RED, MAROON, GREEN, GRAY, DARKGRAY,
  CAMERA_PERSPECTIVE, CAMERA_FIRST_PERSON,
  MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d picking')

const camera = {
  position: { x: 10, y: 10, z: 10 },
  target: { x: 0, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 45,
  projection: CAMERA_PERSPECTIVE,
}
const cubePosition = { x: 0, y: 1, z: 0 }
const cubeSize = { x: 2, y: 2, z: 2 }
let ray = { position: { x: 0, y: 0, z: 0 }, direction: { x: 0, y: 0, z: 0 } }
let collision = { hit: false, distance: 0, point: { x: 0, y: 0, z: 0 }, normal: { x: 0, y: 0, z: 0 } }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsCursorHidden()) UpdateCamera(camera, CAMERA_FIRST_PERSON)
  if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT)) {
    if (IsCursorHidden()) EnableCursor()
    else DisableCursor()
  }

  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
    if (!collision.hit) {
      ray = GetScreenToWorldRay(GetMousePosition(), camera)
      collision = GetRayCollisionBox(ray, {
        min: { x: cubePosition.x - cubeSize.x / 2, y: cubePosition.y - cubeSize.y / 2, z: cubePosition.z - cubeSize.z / 2 },
        max: { x: cubePosition.x + cubeSize.x / 2, y: cubePosition.y + cubeSize.y / 2, z: cubePosition.z + cubeSize.z / 2 },
      })
    } else {
      collision.hit = false
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginMode3D(camera)
  if (collision.hit) {
    DrawCube(cubePosition, cubeSize.x, cubeSize.y, cubeSize.z, RED)
    DrawCubeWires(cubePosition, cubeSize.x, cubeSize.y, cubeSize.z, MAROON)
    DrawCubeWires(cubePosition, cubeSize.x + 0.2, cubeSize.y + 0.2, cubeSize.z + 0.2, GREEN)
  } else {
    DrawCube(cubePosition, cubeSize.x, cubeSize.y, cubeSize.z, GRAY)
    DrawCubeWires(cubePosition, cubeSize.x, cubeSize.y, cubeSize.z, DARKGRAY)
  }
  DrawRay(ray, MAROON)
  DrawGrid(10, 1)
  EndMode3D()
  DrawText('Try clicking on the box with your mouse!', 240, 10, 20, DARKGRAY)
  if (collision.hit) DrawText('BOX SELECTED', (screenWidth - MeasureText('BOX SELECTED', 30)) / 2, screenHeight * 0.1 | 0, 30, GREEN)
  DrawText('Right click mouse to toggle camera controls', 10, 430, 10, GRAY)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
