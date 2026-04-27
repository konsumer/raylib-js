// raylib [audio] example - amp envelope
// Example originally created with raylib 6.0, last time updated with raylib 6.0
//
// NOTE: This example uses GuiSliderBar from raygui. If GuiSliderBar is not available
// in the binding, those calls will need an alternative UI approach.
// NOTE: SetAudioStreamBufferSizeDefault is not supported.
// NOTE: UpdateAudioStream with a Float32Array is used here.

import * as rl from '../../lib/index.js'

const BUFFER_SIZE = 4096
const SAMPLE_RATE = 44100

// ADSR state enum values
const IDLE = 0
const ATTACK = 1
const DECAY = 2
const SUSTAIN = 3
const RELEASE = 4

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [audio] example - amp envelope')

rl.InitAudioDevice()

// NOTE: not supported — SetAudioStreamBufferSizeDefault(BUFFER_SIZE)
const buffer = new Float32Array(BUFFER_SIZE)

// Init raw audio stream (sample rate: 44100, sample size: 32bit-float, channels: 1-mono)
const stream = rl.LoadAudioStream(SAMPLE_RATE, 32, 1)

// Init Phase
let audioTime = 0.0

// ADSR envelope state
const env = {
    attackTime: 1.0,
    decayTime: 1.0,
    sustainLevel: 0.5,
    releaseTime: 1.0,
    currentValue: 0.0,
    state: IDLE
}

rl.SetTargetFPS(60)

function fillAudioBuffer(i, envelopeValue) {
    const frequency = 440
    buffer[i] = envelopeValue * Math.sin(2.0 * Math.PI * frequency * audioTime)
    audioTime += 1.0 / SAMPLE_RATE
}

function updateEnvelope() {
    const sampleTime = 1.0 / SAMPLE_RATE

    switch (env.state) {
        case ATTACK:
            env.currentValue += (1.0 / env.attackTime) * sampleTime
            if (env.currentValue >= 1.0) {
                env.currentValue = 1.0
                env.state = DECAY
            }
            break
        case DECAY:
            env.currentValue -= ((1.0 - env.sustainLevel) / env.decayTime) * sampleTime
            if (env.currentValue <= env.sustainLevel) {
                env.currentValue = env.sustainLevel
                env.state = SUSTAIN
            }
            break
        case SUSTAIN:
            env.currentValue = env.sustainLevel
            break
        case RELEASE:
            env.currentValue -= (env.sustainLevel / env.releaseTime) * sampleTime
            if (env.currentValue <= 0.001) {
                env.currentValue = 0.0
                env.state = IDLE
            }
            break
        default:
            break
    }
}

function drawADSRGraph(bounds) {
    rl.DrawRectangleRec(bounds, rl.Fade(rl.LIGHTGRAY, 0.3))
    rl.DrawRectangleLinesEx(bounds, 1, rl.GRAY)

    // Fixed visual width for sustain stage
    const sustainWidth = 1.0

    // Total time to visualize
    const totalTime = env.attackTime + env.decayTime + sustainWidth + env.releaseTime

    const scaleX = bounds.width / totalTime
    const scaleY = bounds.height

    const start = { x: bounds.x, y: bounds.y + bounds.height }
    const peak = { x: start.x + env.attackTime * scaleX, y: bounds.y }
    const sustain = { x: peak.x + env.decayTime * scaleX, y: bounds.y + (1.0 - env.sustainLevel) * scaleY }
    const rel = { x: sustain.x + sustainWidth * scaleX, y: sustain.y }
    const end = { x: rel.x + env.releaseTime * scaleX, y: bounds.y + bounds.height }

    rl.DrawLineV(start, peak, rl.SKYBLUE)
    rl.DrawLineV(peak, sustain, rl.BLUE)
    rl.DrawLineV(sustain, rel, rl.DARKBLUE)
    rl.DrawLineV(rel, end, rl.ORANGE)

    rl.DrawText('ADSR Visualizer', bounds.x, bounds.y - 20, 10, rl.DARKGRAY)
}

// Main game loop
while (!rl.WindowShouldClose()) {
    // Update
    if (rl.IsKeyPressed(rl.KEY_SPACE)) env.state = ATTACK

    if (rl.IsKeyReleased(rl.KEY_SPACE) && env.state !== IDLE) env.state = RELEASE

    if (rl.IsAudioStreamProcessed(stream)) {
        if (env.state !== IDLE || env.currentValue > 0.0) {
            for (let i = 0; i < BUFFER_SIZE; i++) {
                updateEnvelope()
                fillAudioBuffer(i, env.currentValue)
            }
        } else {
            // Clear buffer if silent to avoid looping noise
            for (let i = 0; i < BUFFER_SIZE; i++) buffer[i] = 0
            audioTime = 0.0
        }

        rl.UpdateAudioStream(stream, buffer, BUFFER_SIZE)
    }

    if (!rl.IsAudioStreamPlaying(stream)) rl.PlayAudioStream(stream)

    // Draw
    rl.BeginDrawing()

        rl.ClearBackground(rl.RAYWHITE)

        // NOTE: GuiSliderBar is part of raygui — if not bound, these calls are no-ops.
        // Replace with keyboard controls if needed.
        if (typeof rl.GuiSliderBar === 'function') {
            rl.GuiSliderBar({ x: 100, y: 60, width: 400, height: 30 }, 'Attack (s)', rl.TextFormat('%2.2fs', env.attackTime), env.attackTime, 0.1, 3.0)
            rl.GuiSliderBar({ x: 100, y: 100, width: 400, height: 30 }, 'Decay (s)', rl.TextFormat('%2.2fs', env.decayTime), env.decayTime, 0.1, 3.0)
            rl.GuiSliderBar({ x: 100, y: 140, width: 400, height: 30 }, 'Sustain', rl.TextFormat('%2.2f', env.sustainLevel), env.sustainLevel, 0.0, 1.0)
            rl.GuiSliderBar({ x: 100, y: 180, width: 400, height: 30 }, 'Release (s)', rl.TextFormat('%2.2fs', env.releaseTime), env.releaseTime, 0.1, 3.0)
        } else {
            rl.DrawText(`Attack:  ${env.attackTime.toFixed(2)}s`, 100, 60, 20, rl.DARKGRAY)
            rl.DrawText(`Decay:   ${env.decayTime.toFixed(2)}s`, 100, 90, 20, rl.DARKGRAY)
            rl.DrawText(`Sustain: ${env.sustainLevel.toFixed(2)}`, 100, 120, 20, rl.DARKGRAY)
            rl.DrawText(`Release: ${env.releaseTime.toFixed(2)}s`, 100, 150, 20, rl.DARKGRAY)
        }

        drawADSRGraph({ x: 100, y: 250, width: 400, height: 100 })

        rl.DrawCircleV({ x: 520, y: 350 - env.currentValue * 100 }, 5, rl.MAROON)
        rl.DrawText(rl.TextFormat('Current Gain: %2.2f', env.currentValue), 535, 345 - Math.floor(env.currentValue * 100), 10, rl.MAROON)

        rl.DrawText('Press SPACE to PLAY the sound!', 200, 400, 20, rl.LIGHTGRAY)

    rl.EndDrawing()
}

// De-Initialization
rl.UnloadAudioStream(stream)
rl.CloseAudioDevice()

rl.CloseWindow()
