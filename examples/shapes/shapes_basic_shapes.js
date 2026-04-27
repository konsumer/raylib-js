// raylib [shapes] example - basic shapes
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - basic shapes')

let rotation = 0.0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  rotation += 0.2

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawText('some basic shapes available on raylib', 20, 20, 20, rl.DARKGRAY)

  // Circle shapes and lines
  rl.DrawCircle((screenWidth / 5) | 0, 120, 35, rl.DARKBLUE)
  rl.DrawCircleGradient({ x: screenWidth / 5.0, y: 220.0 }, 60, rl.GREEN, rl.SKYBLUE)
  rl.DrawCircleLines((screenWidth / 5) | 0, 340, 80, rl.DARKBLUE)
  rl.DrawEllipse((screenWidth / 5) | 0, 120, 25, 20, rl.YELLOW)
  rl.DrawEllipseLines((screenWidth / 5) | 0, 120, 30, 25, rl.YELLOW)

  // Rectangle shapes and lines
  rl.DrawRectangle((screenWidth / 4 * 2 - 60) | 0, 100, 120, 60, rl.RED)
  rl.DrawRectangleGradientH((screenWidth / 4 * 2 - 90) | 0, 170, 180, 130, rl.MAROON, rl.GOLD)
  rl.DrawRectangleLines((screenWidth / 4 * 2 - 40) | 0, 320, 80, 60, rl.ORANGE)

  // Triangle shapes and lines
  rl.DrawTriangle(
    { x: screenWidth / 4.0 * 3.0, y: 80.0 },
    { x: screenWidth / 4.0 * 3.0 - 60.0, y: 150.0 },
    { x: screenWidth / 4.0 * 3.0 + 60.0, y: 150.0 },
    rl.VIOLET
  )

  rl.DrawTriangleLines(
    { x: screenWidth / 4.0 * 3.0, y: 160.0 },
    { x: screenWidth / 4.0 * 3.0 - 20.0, y: 230.0 },
    { x: screenWidth / 4.0 * 3.0 + 20.0, y: 230.0 },
    rl.DARKBLUE
  )

  // Polygon shapes and lines
  rl.DrawPoly({ x: screenWidth / 4.0 * 3, y: 330 }, 6, 80, rotation, rl.BROWN)
  rl.DrawPolyLines({ x: screenWidth / 4.0 * 3, y: 330 }, 6, 90, rotation, rl.BROWN)
  rl.DrawPolyLinesEx({ x: screenWidth / 4.0 * 3, y: 330 }, 6, 85, rotation, 6, rl.BEIGE)

  rl.DrawLine(18, 42, screenWidth - 18, 42, rl.BLACK)

  rl.EndDrawing()
}

rl.CloseWindow()
