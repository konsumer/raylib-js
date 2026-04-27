// raylib [audio] example - module playing
// Example originally created with raylib 1.5, last time updated with raylib 3.5

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/audio/resources/')

const MAX_CIRCLES = 64

const screenWidth = 800
const screenHeight = 450

rl.SetConfigFlags(rl.FLAG_MSAA_4X_HINT)  // NOTE: Try to enable MSAA 4X

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - module playing')

rl.InitAudioDevice()                  // Initialize audio device

const colors = [
    rl.ORANGE, rl.RED, rl.GOLD, rl.LIME, rl.BLUE, rl.VIOLET, rl.BROWN, rl.LIGHTGRAY,
    rl.PINK, rl.YELLOW, rl.GREEN, rl.SKYBLUE, rl.PURPLE, rl.BEIGE
]

// Creates some circles for visual effect
const circles = Array.from({ length: MAX_CIRCLES }, () => ({
    position: { x: 0, y: 0 },
    radius: 0,
    alpha: 0,
    speed: 0,
    color: rl.WHITE
}))

for (let i = MAX_CIRCLES - 1; i >= 0; i--) {
    circles[i].alpha = 0.0
    circles[i].radius = rl.GetRandomValue(10, 40)
    circles[i].position.x = rl.GetRandomValue(Math.floor(circles[i].radius), Math.floor(screenWidth - circles[i].radius))
    circles[i].position.y = rl.GetRandomValue(Math.floor(circles[i].radius), Math.floor(screenHeight - circles[i].radius))
    circles[i].speed = rl.GetRandomValue(1, 100) / 2000.0
    circles[i].color = colors[rl.GetRandomValue(0, 13)]
}

const music = rl.LoadMusicStream(join(RESOURCES, 'mini1111.xm'))
music.looping = false
let pitch = 1.0

rl.PlayMusicStream(music)

let timePlayed = 0.0
let pause = false

rl.SetTargetFPS(60)               // Set our game to run at 60 frames-per-second

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    rl.UpdateMusicStream(music)      // Update music buffer with new stream data

    // Restart music playing (stop and play)
    if (rl.IsKeyPressed(rl.KEY_SPACE)) {
        rl.StopMusicStream(music)
        rl.PlayMusicStream(music)
        pause = false
    }

    // Pause/Resume music playing
    if (rl.IsKeyPressed(rl.KEY_P)) {
        pause = !pause

        if (pause) rl.PauseMusicStream(music)
        else rl.ResumeMusicStream(music)
    }

    if (rl.IsKeyDown(rl.KEY_DOWN)) pitch -= 0.01
    else if (rl.IsKeyDown(rl.KEY_UP)) pitch += 0.01

    rl.SetMusicPitch(music, pitch)

    // Get timePlayed scaled to bar dimensions
    timePlayed = rl.GetMusicTimePlayed(music) / rl.GetMusicTimeLength(music) * (screenWidth - 40)

    // Color circles animation
    for (let i = MAX_CIRCLES - 1; i >= 0 && !pause; i--) {
        circles[i].alpha += circles[i].speed
        circles[i].radius += circles[i].speed * 10.0

        if (circles[i].alpha > 1.0) circles[i].speed *= -1

        if (circles[i].alpha <= 0.0) {
            circles[i].alpha = 0.0
            circles[i].radius = rl.GetRandomValue(10, 40)
            circles[i].position.x = rl.GetRandomValue(Math.floor(circles[i].radius), Math.floor(screenWidth - circles[i].radius))
            circles[i].position.y = rl.GetRandomValue(Math.floor(circles[i].radius), Math.floor(screenHeight - circles[i].radius))
            circles[i].color = colors[rl.GetRandomValue(0, 13)]
            circles[i].speed = rl.GetRandomValue(1, 100) / 2000.0
        }
    }

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        for (let i = MAX_CIRCLES - 1; i >= 0; i--) {
            rl.DrawCircleV(circles[i].position, circles[i].radius, rl.Fade(circles[i].color, circles[i].alpha))
        }

        // Draw time bar
        rl.DrawRectangle(20, screenHeight - 20 - 12, screenWidth - 40, 12, rl.LIGHTGRAY)
        rl.DrawRectangle(20, screenHeight - 20 - 12, Math.floor(timePlayed), 12, rl.MAROON)
        rl.DrawRectangleLines(20, screenHeight - 20 - 12, screenWidth - 40, 12, rl.GRAY)

        // Draw help instructions
        rl.DrawRectangle(20, 20, 425, 145, rl.WHITE)
        rl.DrawRectangleLines(20, 20, 425, 145, rl.GRAY)
        rl.DrawText('PRESS SPACE TO RESTART MUSIC', 40, 40, 20, rl.BLACK)
        rl.DrawText('PRESS P TO PAUSE/RESUME', 40, 70, 20, rl.BLACK)
        rl.DrawText('PRESS UP/DOWN TO CHANGE SPEED', 40, 100, 20, rl.BLACK)
        rl.DrawText(rl.TextFormat('SPEED: %f', pitch), 40, 130, 20, rl.MAROON)

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadMusicStream(music)          // Unload music stream buffers from RAM

rl.CloseAudioDevice()     // Close audio device (music streaming is automatically stopped)

rl.CloseWindow()          // Close window and OpenGL context
