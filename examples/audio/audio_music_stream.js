// raylib [audio] example - music stream
// Example originally created with raylib 1.3, last time updated with raylib 4.2

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/audio/resources/')

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - music stream')

rl.InitAudioDevice()              // Initialize audio device

const music = rl.LoadMusicStream(join(RESOURCES, 'country.mp3'))

rl.PlayMusicStream(music)

let timePlayed = 0.0        // Time played normalized [0.0..1.0]
let pause = false            // Music playing paused

let pan = 0.0               // Default audio pan center [-1.0..1.0]
rl.SetMusicPan(music, pan)

let volume = 0.8            // Default audio volume [0.0..1.0]
rl.SetMusicVolume(music, volume)

rl.SetTargetFPS(30)               // Set our game to run at 30 frames-per-second

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    rl.UpdateMusicStream(music)   // Update music buffer with new stream data

    // Restart music playing (stop and play)
    if (rl.IsKeyPressed(rl.KEY_SPACE)) {
        rl.StopMusicStream(music)
        rl.PlayMusicStream(music)
    }

    // Pause/Resume music playing
    if (rl.IsKeyPressed(rl.KEY_P)) {
        pause = !pause

        if (pause) rl.PauseMusicStream(music)
        else rl.ResumeMusicStream(music)
    }

    // Set audio pan
    if (rl.IsKeyDown(rl.KEY_LEFT)) {
        pan -= 0.05
        if (pan < -1.0) pan = -1.0
        rl.SetMusicPan(music, pan)
    } else if (rl.IsKeyDown(rl.KEY_RIGHT)) {
        pan += 0.05
        if (pan > 1.0) pan = 1.0
        rl.SetMusicPan(music, pan)
    }

    // Set audio volume
    if (rl.IsKeyDown(rl.KEY_DOWN)) {
        volume -= 0.05
        if (volume < 0.0) volume = 0.0
        rl.SetMusicVolume(music, volume)
    } else if (rl.IsKeyDown(rl.KEY_UP)) {
        volume += 0.05
        if (volume > 1.0) volume = 1.0
        rl.SetMusicVolume(music, volume)
    }

    // Get normalized time played for current music stream
    timePlayed = rl.GetMusicTimePlayed(music) / rl.GetMusicTimeLength(music)

    if (timePlayed > 1.0) timePlayed = 1.0   // Make sure time played is no longer than music

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        rl.DrawText('MUSIC SHOULD BE PLAYING!', 255, 150, 20, rl.LIGHTGRAY)

        rl.DrawText('LEFT-RIGHT for PAN CONTROL', 320, 74, 10, rl.DARKBLUE)
        rl.DrawRectangle(300, 100, 200, 12, rl.LIGHTGRAY)
        rl.DrawRectangleLines(300, 100, 200, 12, rl.GRAY)
        rl.DrawRectangle(Math.floor(300 + (pan + 1.0) / 2.0 * 200 - 5), 92, 10, 28, rl.DARKGRAY)

        rl.DrawRectangle(200, 200, 400, 12, rl.LIGHTGRAY)
        rl.DrawRectangle(200, 200, Math.floor(timePlayed * 400.0), 12, rl.MAROON)
        rl.DrawRectangleLines(200, 200, 400, 12, rl.GRAY)

        rl.DrawText('PRESS SPACE TO RESTART MUSIC', 215, 250, 20, rl.LIGHTGRAY)
        rl.DrawText('PRESS P TO PAUSE/RESUME MUSIC', 208, 280, 20, rl.LIGHTGRAY)

        rl.DrawText('UP-DOWN for VOLUME CONTROL', 320, 334, 10, rl.DARKGREEN)
        rl.DrawRectangle(300, 360, 200, 12, rl.LIGHTGRAY)
        rl.DrawRectangleLines(300, 360, 200, 12, rl.GRAY)
        rl.DrawRectangle(Math.floor(300 + volume * 200 - 5), 352, 10, 28, rl.DARKGRAY)

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadMusicStream(music)   // Unload music stream buffers from RAM

rl.CloseAudioDevice()         // Close audio device (music streaming is automatically stopped)

rl.CloseWindow()              // Close window and OpenGL context
