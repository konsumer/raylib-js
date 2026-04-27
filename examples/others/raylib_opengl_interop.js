// raylib [others] example - OpenGL interoperatibility
//
// Mixes raylib and plain OpenGL code to draw a GL_POINTS based particle system.
// The primary point is to demonstrate raylib and OpenGL interop.
//
// Example complexity rating: [★★★★] 4/4
// Example originally created with raylib 3.8, last time updated with raylib 4.0
// Copyright (c) 2021-2025 Stephan Soller (@arkanis) and Ramon Santamaria (@raysan5)
//
// NOTE: The raw OpenGL calls in this example (glGenVertexArrays, glBindVertexArray,
// glGenBuffers, glBindBuffer, glBufferData, glVertexAttribPointer,
// glEnableVertexAttribArray, glUseProgram, glUniform1f, glUniform4fv,
// glUniformMatrix4fv, glDrawArrays, glDeleteBuffers, glDeleteVertexArrays,
// glEnable, glBindVertexArray) operate on raw float*/unsigned char* arrays and
// native GL handles which are not exposed through the NAPI wrapper.
// The raw OpenGL VAO/VBO particle system cannot be ported as-is.
// The raylib framing (window, camera, draw calls, shader loading) is preserved
// and the OpenGL particle draw section is marked as unsupported.

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/others/resources/')

const MAX_PARTICLES = 1000
const GLSL_VERSION = 330

// Initialization
const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [others] example - OpenGL interoperatibility')

const shader = rl.LoadShader(
  join(RESOURCES, `shaders/glsl${GLSL_VERSION}/point_particle.vs`),
  join(RESOURCES, `shaders/glsl${GLSL_VERSION}/point_particle.fs`)
)

const currentTimeLoc = rl.GetShaderLocation(shader, 'currentTime')
// const colorLoc = rl.GetShaderLocation(shader, 'color')  // used in raw GL call below

// Initialize particle data
const particles = []
for (let i = 0; i < MAX_PARTICLES; i++) {
  particles.push({
    x: rl.GetRandomValue(20, screenWidth - 20),
    y: rl.GetRandomValue(50, screenHeight - 20),
    period: rl.GetRandomValue(10, 30) / 10.0
  })
}

// UNSUPPORTED: The following raw OpenGL setup cannot be ported:
//   glGenVertexArrays, glBindVertexArray, glGenBuffers, glBindBuffer,
//   glBufferData (with raw Particle float array), glVertexAttribPointer,
//   glEnableVertexAttribArray, glEnable(GL_PROGRAM_POINT_SIZE)
// These require direct access to native OpenGL handles and raw memory buffers.

rl.SetTargetFPS(60)

// Main game loop
while (!rl.WindowShouldClose()) {
  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.WHITE)

  rl.DrawRectangle(10, 10, 210, 30, rl.MAROON)
  rl.DrawText(`${MAX_PARTICLES} particles in one vertex buffer`, 20, 20, 10, rl.RAYWHITE)

  rl.rlDrawRenderBatchActive()  // Draw internal buffers data (previous draw calls)

  // UNSUPPORTED: Raw OpenGL particle rendering block cannot be ported:
  //   glUseProgram(shader.id)
  //   glUniform1f(currentTimeLoc, GetTime())
  //   glUniform4fv(colorLoc, 1, ColorNormalize({255, 0, 0, 128}))
  //   MatrixMultiply / MatrixToFloat / glUniformMatrix4fv
  //   glBindVertexArray(vao) / glDrawArrays(GL_POINTS, 0, MAX_PARTICLES)
  // These require raw GL function pointers and native memory access.

  rl.DrawFPS(screenWidth - 100, 10)

  rl.EndDrawing()
}

// De-Initialization
// UNSUPPORTED: glDeleteBuffers(1, &vbo) / glDeleteVertexArrays(1, &vao)

rl.UnloadShader(shader)
rl.CloseWindow()
