// raylib [shapes] example - circle sector drawing
// NOTE: This example uses raygui for sliders; raygui is not available in this binding,
// so sliders are omitted and values use their defaults.
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - circle sector drawing')

const center = { x: (rl.GetScreenWidth() - 300) / 2.0, y: rl.GetScreenHeight() / 2.0 }

let outerRadius = 180.0
let startAngle = 0.0
let endAngle = 180.0
let segments = 10.0
let minSegments = 4

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawLine(500, 0, 500, rl.GetScreenHeight(), rl.Fade(rl.LIGHTGRAY, 0.6))
  rl.DrawRectangle(500, 0, rl.GetScreenWidth() - 500, rl.GetScreenHeight(), rl.Fade(rl.LIGHTGRAY, 0.3))

  rl.DrawCircleSector(center, outerRadius, startAngle, endAngle, segments | 0, rl.Fade(rl.MAROON, 0.3))
  rl.DrawCircleSectorLines(center, outerRadius, startAngle, endAngle, segments | 0, rl.Fade(rl.MAROON, 0.6))

  minSegments = Math.trunc(Math.ceil((endAngle - startAngle) / 90))
  rl.DrawText(
    rl.TextFormat('MODE: %s', (segments >= minSegments) ? 'MANUAL' : 'AUTO'),
    600, 200, 10, (segments >= minSegments) ? rl.MAROON : rl.DARKGRAY
  )

  rl.DrawText(rl.TextFormat('StartAngle: %.2f', startAngle), 600, 40, 10, rl.DARKGRAY)
  rl.DrawText(rl.TextFormat('EndAngle: %.2f', endAngle), 600, 70, 10, rl.DARKGRAY)
  rl.DrawText(rl.TextFormat('Radius: %.2f', outerRadius), 600, 140, 10, rl.DARKGRAY)
  rl.DrawText(rl.TextFormat('Segments: %.2f', segments), 600, 170, 10, rl.DARKGRAY)

  rl.DrawFPS(10, 10)
  rl.EndDrawing()
}

rl.CloseWindow()
