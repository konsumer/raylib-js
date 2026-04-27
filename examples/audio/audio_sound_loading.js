// raylib [audio] example - sound loading
// Example originally created with raylib 1.1, last time updated with raylib 3.5

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/audio/resources/')

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - sound loading')

rl.InitAudioDevice()      // Initialize audio device

const fxWav = rl.LoadSound(join(RESOURCES, 'sound.wav'))         // Load WAV audio file
const fxOgg = rl.LoadSound(join(RESOURCES, 'target.ogg'))        // Load OGG audio file

rl.SetTargetFPS(60)               // Set our game to run at 60 frames-per-second

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    if (rl.IsKeyPressed(rl.KEY_SPACE)) rl.PlaySound(fxWav)      // Play WAV sound
    if (rl.IsKeyPressed(rl.KEY_ENTER)) rl.PlaySound(fxOgg)      // Play OGG sound

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        rl.DrawText('Press SPACE to PLAY the WAV sound!', 200, 180, 20, rl.LIGHTGRAY)
        rl.DrawText('Press ENTER to PLAY the OGG sound!', 200, 220, 20, rl.LIGHTGRAY)

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadSound(fxWav)     // Unload sound data
rl.UnloadSound(fxOgg)     // Unload sound data

rl.CloseAudioDevice()     // Close audio device

rl.CloseWindow()          // Close window and OpenGL context
