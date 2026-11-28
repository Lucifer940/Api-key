package com.apikey.app

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

/**
 * Realistic 3D Perspective Hotspot Reactor Animation for Android Jetpack Compose.
 * Renders a volumetric glowing 3D sphere, 3 gyroscopic 3D orbital rings, and
 * orbiting Hotspot satellite nodes at 60 FPS.
 */
@Composable
fun Hotspot3DView(activeNodes: Int = 4, modifier: Modifier = Modifier) {
    val inf = rememberInfiniteTransition(label = "hotspot3d")
    val phase by inf.animateFloat(
        initialValue = 0f,
        targetValue = (Math.PI * 2.0).toFloat(),
        animationSpec = infiniteRepeatable(tween(7000, easing = LinearEasing)),
        label = "phase"
    )
    val pulse by inf.animateFloat(
        initialValue = 0.92f,
        targetValue = 1.12f,
        animationSpec = infiniteRepeatable(tween(1400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "pulse"
    )

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(210.dp)
            .clip(RoundedCornerShape(20.dp))
            .background(
                Brush.radialGradient(
                    colors = listOf(Color(0xFF131D3B), Color(0xFF05070E))
                )
            )
    ) {
        val cx = size.width / 2f
        val cy = size.height / 2f
        val baseR = min(size.width, size.height) * 0.25f * pulse
        val fov = 320f

        fun project(x: Float, y: Float, z: Float): Pair<Offset, Float> {
            val scale = fov / (fov + z + 180f)
            return Offset(cx + x * scale, cy + y * scale) to scale
        }

        // Volumetric outer aura
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x6622D3EE), Color(0x338B5CF6), Color.Transparent),
                center = Offset(cx, cy),
                radius = baseR * 2.6f
            ),
            radius = baseR * 2.6f,
            center = Offset(cx, cy)
        )

        // 3 Gyroscopic 3D Orbital Hotspot Rings
        val ringColors = listOf(Color(0xFF22D3EE), Color(0xFFF43F5E), Color(0xFFA78BFA))
        for (ringIdx in 0..2) {
            val rRadius = baseR * (1.35f + ringIdx * 0.28f)
            val tiltX = 0.55f + ringIdx * 0.48f
            val rotSpeed = if (ringIdx % 2 == 0) phase else -phase * 1.2f
            var prev: Offset? = null
            val steps = 48
            for (s in 0..steps) {
                val a = (s.toFloat() / steps) * (Math.PI * 2.0).toFloat() + rotSpeed
                val rx = cos(a) * rRadius
                val ry = sin(a) * rRadius * cos(tiltX)
                val rz = sin(a) * rRadius * sin(tiltX)
                val (pt, sc) = project(rx, ry, rz)
                prev?.let { p ->
                    drawLine(
                        color = ringColors[ringIdx].copy(alpha = (0.35f + 0.55f * sc).coerceIn(0.2f, 0.95f)),
                        start = p,
                        end = pt,
                        strokeWidth = 3.2f * sc
                    )
                }
                prev = pt
            }
        }

        // Central 3D Specular Metallic/Plasma Sphere
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color.White, Color(0xFF22D3EE), Color(0xFF7C3AED), Color(0xFF0F172A)),
                center = Offset(cx - baseR * 0.3f, cy - baseR * 0.3f),
                radius = baseR * 1.2f
            ),
            radius = baseR,
            center = Offset(cx, cy)
        )

        // Orbiting Hotspot Client Key Nodes + Energy Beams
        val count = activeNodes.coerceIn(3, 10)
        for (i in 0 until count) {
            val ang = phase * 1.3f + i * ((Math.PI * 2.0).toFloat() / count)
            val ox = cos(ang) * baseR * 1.75f
            val oy = sin(ang * 1.5f) * baseR * 0.55f
            val oz = sin(ang) * baseR * 1.75f
            val (nodePt, sc) = project(ox, oy, oz)
            drawLine(
                color = Color(0x6638BDF8),
                start = Offset(cx, cy),
                end = nodePt,
                strokeWidth = 1.8f
            )
            drawCircle(
                color = if (i % 2 == 0) Color(0xFF67E8F9) else Color(0xFFFB7185),
                radius = 7.5f * sc,
                center = nodePt
            )
        }
    }
}
