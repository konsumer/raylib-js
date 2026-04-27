// raylib [audio] example - sound multi
// Example originally created with raylib 5.0, last time updated with raylib 5.0

import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/audio/resources/')

const MAX_SOUNDS = 10
const soundArray = new Array(MAX_SOUNDS)
let currentSound = 0

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - sound multi')

rl.InitAudioDevice()      // Initialize audio device

// Load audio file into the first slot as the 'source' sound,
// this sound owns the sample data
soundArray[0] = rl.LoadSound(join(RESOURCES, 'sound.wav'))

// Load an alias of the sound into slots 1-9. These do not own the sound data, but can be played
for (let i = 1; i < MAX_SOUNDS; i++) soundArray[i] = rl.LoadSoundAlias(soundArray[0])

currentSound = 0               // Set the sound list to the start

rl.SetTargetFPS(60)               // Set our game to run at 60 frames-per-second

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    if (rl.IsKeyPressed(rl.KEY_SPACE)) {
        rl.PlaySound(soundArray[currentSound])    // Play the next open sound slot
        currentSound++                             // Increment the sound slot

        // If the sound slot is out of bounds, go back to 0
        if (currentSound >= MAX_SOUNDS) currentSound = 0

        // NOTE: Another approach would be to look at the list for the first sound
        // that is not playing and use that slot
    }

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        rl.DrawText('Press SPACE to PLAY a WAV sound!', 200, 180, 20, rl.LIGHTGRAY)

    rl.EndDrawing()
}

// De-Initialization
for (let i = 1; i < MAX_SOUNDS; i++) rl.UnloadSoundAlias(soundArray[i]) // Unload sound aliases
rl.UnloadSound(soundArray[0]) // Unload source sound data

rl.CloseAudioDevice()     // Close audio device

rl.CloseWindow()          // Close window and OpenGL context
