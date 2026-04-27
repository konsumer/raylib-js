// raylib [audio] example - raw stream
// Example originally created with raylib 1.6, last time updated with raylib 6.0
//
// NOTE: SetAudioStreamBufferSizeDefault is not supported — buffer size hint skipped.
// UpdateAudioStream with a float buffer works if the binding accepts a Float32Array.

import * as rl from '../../lib/index.js'

const BUFFER_SIZE = 4096
const SAMPLE_RATE = 44100

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - raw stream')

rl.InitAudioDevice()

// NOTE: not supported — SetAudioStreamBufferSizeDefault(BUFFER_SIZE)
const buffer = new Float32Array(BUFFER_SIZE)

// Init raw audio stream (sample rate: 44100, sample size: 32bit-float, channels: 1-mono)
const stream = rl.LoadAudioStream(SAMPLE_RATE, 32, 1)
let pan = 0.0
rl.SetAudioStreamPan(stream, pan)
rl.PlayAudioStream(stream)

let sineFrequency = 440
let newSineFrequency = 440
let sineIndex = 0
let sineStartTime = 0.0

rl.SetTargetFPS(30)

// Main game loop
while (!rl.WindowShouldClose()) {  // Detect window close button or ESC key
    // Update
    if (rl.IsKeyDown(rl.KEY_UP)) {
        newSineFrequency += 10
        if (newSineFrequency > 12500) newSineFrequency = 12500
    }

    if (rl.IsKeyDown(rl.KEY_DOWN)) {
        newSineFrequency -= 10
        if (newSineFrequency < 20) newSineFrequency = 20
    }

    if (rl.IsKeyDown(rl.KEY_LEFT)) {
        pan -= 0.01
        if (pan < -1.0) pan = -1.0
        rl.SetAudioStreamPan(stream, pan)
    }

    if (rl.IsKeyDown(rl.KEY_RIGHT)) {
        pan += 0.01
        if (pan > 1.0) pan = 1.0
        rl.SetAudioStreamPan(stream, pan)
    }

    if (rl.IsAudioStreamProcessed(stream)) {
        for (let i = 0; i < BUFFER_SIZE; i++) {
            const wavelength = Math.floor(SAMPLE_RATE / sineFrequency)
            buffer[i] = Math.sin(2 * Math.PI * sineIndex / wavelength)
            sineIndex++

            if (sineIndex >= wavelength) {
                sineFrequency = newSineFrequency
                sineIndex = 0
                sineStartTime = rl.GetTime()
            }
        }

        rl.UpdateAudioStream(stream, buffer, BUFFER_SIZE)
    }

    // Draw
    rl.BeginDrawing()
        rl.ClearBackground(rl.RAYWHITE)

        rl.DrawText(rl.TextFormat('sine frequency: %i', sineFrequency), screenWidth - 220, 10, 20, rl.RED)
        rl.DrawText(rl.TextFormat('pan: %.2f', pan), screenWidth - 220, 30, 20, rl.RED)
        rl.DrawText('Up/down to change frequency', 10, 10, 20, rl.DARKGRAY)
        rl.DrawText('Left/right to pan', 10, 30, 20, rl.DARKGRAY)

        const windowStart = Math.floor((rl.GetTime() - sineStartTime) * SAMPLE_RATE)
        const windowSize = Math.floor(0.1 * SAMPLE_RATE)
        const wavelength = Math.floor(SAMPLE_RATE / sineFrequency)

        // Draw a sine wave with the same frequency as the one being sent to the audio stream
        for (let i = 0; i < screenWidth; i++) {
            const t0 = windowStart + Math.floor(i * windowSize / screenWidth)
            const t1 = windowStart + Math.floor((i + 1) * windowSize / screenWidth)
            const startPos = { x: i, y: 250 + 50 * Math.sin(2 * Math.PI * t0 / wavelength) }
            const endPos = { x: i + 1, y: 250 + 50 * Math.sin(2 * Math.PI * t1 / wavelength) }
            rl.DrawLineV(startPos, endPos, rl.RED)
        }

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadAudioStream(stream)   // Close raw audio stream and delete buffers from RAM
rl.CloseAudioDevice()          // Close audio device

rl.CloseWindow()               // Close window and OpenGL context
