// raylib [others] example - rlgl standalone
//
// rlgl library is an abstraction layer for multiple OpenGL versions (1.1, 2.1, 3.3 Core, ES 2.0)
// that provides a pseudo-OpenGL 1.1 immediate-mode style API (rlVertex, rlTranslate, rlRotate...)
//
// Example complexity rating: [★★★★] 4/4
// Example originally created with raylib 1.6, last time updated with raylib 4.0
// Copyright (c) 2014-2025 Ramon Santamaria (@raysan5)
//
// NOTE: The original example uses GLFW + rlgl directly, bypassing raylib's window management.
// This port uses raylib's window/draw infrastructure and exposes the same rlgl/raymath calls
// via the rl.* namespace. Custom draw functions (DrawGrid, DrawCube, DrawCubeWires,
// DrawRectangleV) are translated to JS using rl.rlBegin / rl.rlEnd / rl.rlVertex* etc.

import * as rl from '../../lib/index.js'

// Initialization
const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [others] example - rlgl standalone')

rl.rlClearColor(245, 245, 245, 255)
rl.rlEnableDepthTest()

const camera = {
  position: { x: 5.0, y: 5.0, z: 5.0 },
  target:   { x: 0.0, y: 0.0, z: 0.0 },
  up:       { x: 0.0, y: 1.0, z: 0.0 },
  fovy: 45.0,
  projection: rl.CAMERA_PERSPECTIVE
}

const cubePosition = { x: 0.0, y: 0.0, z: 0.0 }

rl.SetTargetFPS(60)

// Main game loop
while (!rl.WindowShouldClose()) {
  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  // Draw 3D elements using camera
  rl.BeginMode3D(camera)

  drawCube(cubePosition, 2.0, 2.0, 2.0, { r: 230, g: 41, b: 55, a: 255 })      // RED
  drawCubeWires(cubePosition, 2.0, 2.0, 2.0, { r: 245, g: 245, b: 245, a: 255 }) // RAYWHITE
  drawGrid(10, 1.0)

  rl.EndMode3D()

  // Draw 2D overlay
  drawRectangleV({ x: 10.0, y: 10.0 }, { x: 780.0, y: 20.0 }, { r: 80, g: 80, b: 80, a: 255 }) // DARKGRAY

  rl.EndDrawing()
}

// De-Initialization
rl.CloseWindow()

// ---------------------------------------------------------------------------
// Helper functions (translated from the C static functions)
// ---------------------------------------------------------------------------

// Draw a rectangle using rlgl immediate-mode style
function drawRectangleV(position, size, color) {
  rl.rlBegin(rl.RL_TRIANGLES)
  rl.rlColor4ub(color.r, color.g, color.b, color.a)

  rl.rlVertex2f(position.x, position.y)
  rl.rlVertex2f(position.x, position.y + size.y)
  rl.rlVertex2f(position.x + size.x, position.y + size.y)

  rl.rlVertex2f(position.x, position.y)
  rl.rlVertex2f(position.x + size.x, position.y + size.y)
  rl.rlVertex2f(position.x + size.x, position.y)
  rl.rlEnd()
}

// Draw a grid centered at (0, 0, 0)
function drawGrid(slices, spacing) {
  const halfSlices = Math.floor(slices / 2)

  rl.rlBegin(rl.RL_LINES)
  for (let i = -halfSlices; i <= halfSlices; i++) {
    if (i === 0) {
      rl.rlColor3f(0.5, 0.5, 0.5)
      rl.rlColor3f(0.5, 0.5, 0.5)
      rl.rlColor3f(0.5, 0.5, 0.5)
      rl.rlColor3f(0.5, 0.5, 0.5)
    } else {
      rl.rlColor3f(0.75, 0.75, 0.75)
      rl.rlColor3f(0.75, 0.75, 0.75)
      rl.rlColor3f(0.75, 0.75, 0.75)
      rl.rlColor3f(0.75, 0.75, 0.75)
    }

    rl.rlVertex3f(i * spacing, 0.0, -halfSlices * spacing)
    rl.rlVertex3f(i * spacing, 0.0,  halfSlices * spacing)

    rl.rlVertex3f(-halfSlices * spacing, 0.0, i * spacing)
    rl.rlVertex3f( halfSlices * spacing, 0.0, i * spacing)
  }
  rl.rlEnd()
}

// Draw cube (center position)
function drawCube(position, width, height, length, color) {
  const x = 0.0
  const y = 0.0
  const z = 0.0

  rl.rlPushMatrix()
  rl.rlTranslatef(position.x, position.y, position.z)

  rl.rlBegin(rl.RL_TRIANGLES)
  rl.rlColor4ub(color.r, color.g, color.b, color.a)

  // Front Face
  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left
  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left

  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Right
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left
  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right

  // Back Face
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Left
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right

  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left

  // Top Face
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Bottom Left
  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Bottom Right

  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left
  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Bottom Right

  // Bottom Face
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Top Left
  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right
  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left

  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Top Right
  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Top Left

  // Right Face
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right
  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Left

  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Left
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Left

  // Left Face
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Right

  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlEnd()

  rl.rlPopMatrix()
}

// Draw cube wires
function drawCubeWires(position, width, height, length, color) {
  const x = 0.0
  const y = 0.0
  const z = 0.0

  rl.rlPushMatrix()
  rl.rlTranslatef(position.x, position.y, position.z)

  rl.rlBegin(rl.RL_LINES)
  rl.rlColor4ub(color.r, color.g, color.b, color.a)

  // Front Face
  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left
  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right

  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right
  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Right

  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Right
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left

  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left
  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left

  // Back Face
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Left
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right

  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right
  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right

  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left

  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Left

  // Top Face
  rl.rlVertex3f(x - width/2, y + height/2, z + length/2)  // Top Left Front
  rl.rlVertex3f(x - width/2, y + height/2, z - length/2)  // Top Left Back

  rl.rlVertex3f(x + width/2, y + height/2, z + length/2)  // Top Right Front
  rl.rlVertex3f(x + width/2, y + height/2, z - length/2)  // Top Right Back

  // Bottom Face
  rl.rlVertex3f(x - width/2, y - height/2, z + length/2)  // Bottom Left Front
  rl.rlVertex3f(x - width/2, y - height/2, z - length/2)  // Bottom Left Back

  rl.rlVertex3f(x + width/2, y - height/2, z + length/2)  // Bottom Right Front
  rl.rlVertex3f(x + width/2, y - height/2, z - length/2)  // Bottom Right Back
  rl.rlEnd()

  rl.rlPopMatrix()
}
