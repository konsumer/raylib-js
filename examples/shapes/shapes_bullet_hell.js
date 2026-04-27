// raylib [shapes] example - bullet hell
import * as rl from '../../lib/index.js'

const MAX_BULLETS = 500000

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - bullet hell')

const bullets = Array.from({ length: MAX_BULLETS }, () => ({
  position: { x: 0, y: 0 },
  acceleration: { x: 0, y: 0 },
  disabled: false,
  color: { r: 0, g: 0, b: 0, a: 255 }
}))

let bulletCount = 0
let bulletDisabledCount = 0
const bulletRadius = 10
let bulletSpeed = 3.0
let bulletRows = 6
const bulletColor = [rl.RED, rl.BLUE]

let baseDirection = 0
let angleIncrement = 5
let spawnCooldown = 2
let spawnCooldownTimer = spawnCooldown

let magicCircleRotation = 0

const bulletTexture = rl.LoadRenderTexture(24, 24)
rl.BeginTextureMode(bulletTexture)
rl.DrawCircle(12, 12, bulletRadius, rl.WHITE)
rl.DrawCircleLines(12, 12, bulletRadius, rl.BLACK)
rl.EndTextureMode()

let drawInPerformanceMode = true

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  if (bulletCount >= MAX_BULLETS) {
    bulletCount = 0
    bulletDisabledCount = 0
  }

  spawnCooldownTimer--
  if (spawnCooldownTimer < 0) {
    spawnCooldownTimer = spawnCooldown

    const degreesPerRow = 360.0 / bulletRows
    for (let row = 0; row < bulletRows; row++) {
      if (bulletCount < MAX_BULLETS) {
        bullets[bulletCount].position = { x: screenWidth / 2, y: screenHeight / 2 }
        bullets[bulletCount].disabled = false
        bullets[bulletCount].color = bulletColor[row % 2]

        const bulletDirection = baseDirection + (degreesPerRow * row)
        bullets[bulletCount].acceleration = {
          x: bulletSpeed * Math.cos(bulletDirection * rl.DEG2RAD),
          y: bulletSpeed * Math.sin(bulletDirection * rl.DEG2RAD)
        }
        bulletCount++
      }
    }

    baseDirection += angleIncrement
  }

  for (let i = 0; i < bulletCount; i++) {
    if (!bullets[i].disabled) {
      bullets[i].position.x += bullets[i].acceleration.x
      bullets[i].position.y += bullets[i].acceleration.y

      if ((bullets[i].position.x < -bulletRadius * 2) ||
        (bullets[i].position.x > screenWidth + bulletRadius * 2) ||
        (bullets[i].position.y < -bulletRadius * 2) ||
        (bullets[i].position.y > screenHeight + bulletRadius * 2)) {
        bullets[i].disabled = true
        bulletDisabledCount++
      }
    }
  }

  if ((rl.IsKeyPressed(rl.KEY_RIGHT) || rl.IsKeyPressed(rl.KEY_D)) && (bulletRows < 359)) bulletRows++
  if ((rl.IsKeyPressed(rl.KEY_LEFT) || rl.IsKeyPressed(rl.KEY_A)) && (bulletRows > 1)) bulletRows--
  if (rl.IsKeyPressed(rl.KEY_UP) || rl.IsKeyPressed(rl.KEY_W)) bulletSpeed += 0.25
  if ((rl.IsKeyPressed(rl.KEY_DOWN) || rl.IsKeyPressed(rl.KEY_S)) && (bulletSpeed > 0.50)) bulletSpeed -= 0.25
  if (rl.IsKeyPressed(rl.KEY_Z) && (spawnCooldown > 1)) spawnCooldown--
  if (rl.IsKeyPressed(rl.KEY_X)) spawnCooldown++
  if (rl.IsKeyPressed(rl.KEY_ENTER)) drawInPerformanceMode = !drawInPerformanceMode

  if (rl.IsKeyDown(rl.KEY_SPACE)) {
    angleIncrement += 1
    angleIncrement %= 360
  }

  if (rl.IsKeyPressed(rl.KEY_C)) {
    bulletCount = 0
    bulletDisabledCount = 0
  }

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  magicCircleRotation++
  rl.DrawRectanglePro(
    { x: screenWidth / 2, y: screenHeight / 2, width: 120, height: 120 },
    { x: 60.0, y: 60.0 }, magicCircleRotation, rl.PURPLE
  )
  rl.DrawRectanglePro(
    { x: screenWidth / 2, y: screenHeight / 2, width: 120, height: 120 },
    { x: 60.0, y: 60.0 }, magicCircleRotation + 45, rl.PURPLE
  )
  rl.DrawCircleLines((screenWidth / 2) | 0, (screenHeight / 2) | 0, 70, rl.BLACK)
  rl.DrawCircleLines((screenWidth / 2) | 0, (screenHeight / 2) | 0, 50, rl.BLACK)
  rl.DrawCircleLines((screenWidth / 2) | 0, (screenHeight / 2) | 0, 30, rl.BLACK)

  if (drawInPerformanceMode) {
    for (let i = 0; i < bulletCount; i++) {
      if (!bullets[i].disabled) {
        rl.DrawTexture(
          bulletTexture.texture,
          (bullets[i].position.x - bulletTexture.texture.width * 0.5) | 0,
          (bullets[i].position.y - bulletTexture.texture.height * 0.5) | 0,
          bullets[i].color
        )
      }
    }
  } else {
    for (let i = 0; i < bulletCount; i++) {
      if (!bullets[i].disabled) {
        rl.DrawCircleV(bullets[i].position, bulletRadius, bullets[i].color)
        rl.DrawCircleLinesV(bullets[i].position, bulletRadius, rl.BLACK)
      }
    }
  }

  rl.DrawRectangle(10, 10, 280, 150, { r: 0, g: 0, b: 0, a: 200 })
  rl.DrawText('Controls:', 20, 20, 10, rl.LIGHTGRAY)
  rl.DrawText('- Right/Left or A/D: Change rows number', 40, 40, 10, rl.LIGHTGRAY)
  rl.DrawText('- Up/Down or W/S: Change bullet speed', 40, 60, 10, rl.LIGHTGRAY)
  rl.DrawText('- Z or X: Change spawn cooldown', 40, 80, 10, rl.LIGHTGRAY)
  rl.DrawText('- Space (Hold): Change the angle increment', 40, 100, 10, rl.LIGHTGRAY)
  rl.DrawText('- Enter: Switch draw method (Performance)', 40, 120, 10, rl.LIGHTGRAY)
  rl.DrawText('- C: Clear bullets', 40, 140, 10, rl.LIGHTGRAY)

  rl.DrawRectangle(610, 10, 170, 30, { r: 0, g: 0, b: 0, a: 200 })
  if (drawInPerformanceMode) rl.DrawText('Draw method: DrawTexture(*)', 620, 20, 10, rl.GREEN)
  else rl.DrawText('Draw method: DrawCircle(*)', 620, 20, 10, rl.RED)

  rl.DrawRectangle(135, 410, 530, 30, { r: 0, g: 0, b: 0, a: 200 })
  rl.DrawText(
    rl.TextFormat('[ FPS: %d, Bullets: %d, Rows: %d, Bullet speed: %.2f, Angle increment per frame: %d, Cooldown: %.0f ]',
      rl.GetFPS(), bulletCount - bulletDisabledCount, bulletRows, bulletSpeed, angleIncrement, spawnCooldown),
    155, 420, 10, rl.GREEN
  )

  rl.EndDrawing()
}

rl.UnloadRenderTexture(bulletTexture)
rl.CloseWindow()
