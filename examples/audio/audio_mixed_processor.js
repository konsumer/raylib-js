// raylib [audio] example - mixed processor
// Example originally created with raylib 4.2, last time updated with raylib 4.2
//
// NOTE: AttachAudioMixedProcessor and DetachAudioMixedProcessor are not supported.
// The audio visualization (averageVolume history) is kept but will show zeros.
// All non-callback code (music, sound loading, drawing) works normally.

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/audio/resources/')

let exponent = 1.0                          // Audio exponentiation value
const averageVolume = new Float32Array(400) // Average volume history (always zero: no processor)

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - mixed processor')

rl.InitAudioDevice()              // Initialize audio device

// NOTE: not supported — AttachAudioMixedProcessor(ProcessAudio)

const music = rl.LoadMusicStream(join(RESOURCES, 'country.mp3'))
const sound = rl.LoadSound(join(RESOURCES, 'coin.wav'))

rl.PlayMusicStream(music)

rl.SetTargetFPS(60)               // Set our game to run at 60 frames-per-second

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    rl.UpdateMusicStream(music)   // Update music buffer with new stream data

    // Modify processing variables
    if (rl.IsKeyPressed(rl.KEY_LEFT)) exponent -= 0.05
    if (rl.IsKeyPressed(rl.KEY_RIGHT)) exponent += 0.05

    if (exponent <= 0.5) exponent = 0.5
    if (exponent >= 3.0) exponent = 3.0

    if (rl.IsKeyPressed(rl.KEY_SPACE)) rl.PlaySound(sound)

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        rl.DrawText('MUSIC SHOULD BE PLAYING!', 255, 150, 20, rl.LIGHTGRAY)

        rl.DrawText(rl.TextFormat('EXPONENT = %.2f', exponent), 215, 180, 20, rl.LIGHTGRAY)

        rl.DrawRectangle(199, 199, 402, 34, rl.LIGHTGRAY)
        for (let i = 0; i < 400; i++) {
            rl.DrawLine(201 + i, 232 - Math.floor(averageVolume[i] * 32), 201 + i, 232, rl.MAROON)
        }
        rl.DrawRectangleLines(199, 199, 402, 34, rl.GRAY)

        rl.DrawText('PRESS SPACE TO PLAY OTHER SOUND', 200, 250, 20, rl.LIGHTGRAY)
        rl.DrawText('USE LEFT AND RIGHT ARROWS TO ALTER DISTORTION', 140, 280, 20, rl.LIGHTGRAY)

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadMusicStream(music)   // Unload music stream buffers from RAM

// NOTE: not supported — DetachAudioMixedProcessor(ProcessAudio)

rl.CloseAudioDevice()         // Close audio device

rl.CloseWindow()              // Close window and OpenGL context
