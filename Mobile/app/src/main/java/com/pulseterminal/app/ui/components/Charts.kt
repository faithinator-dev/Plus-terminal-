package com.pulseterminal.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.Asset
import com.pulseterminal.app.data.ChartType
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.OhlcBar
import com.pulseterminal.app.data.Timeframe
import com.pulseterminal.app.ui.theme.PulseColors
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

@Composable
fun Sparkline(
    history: List<OhlcBar>,
    isPos: Boolean,
    modifier: Modifier = Modifier
) {
    val color = if (isPos) PulseColors.Green else PulseColors.Red
    val pts = history.takeLast(20).map { it.c }
    Canvas(modifier = modifier) {
        if (pts.size < 2) return@Canvas
        val minV = pts.minOrNull() ?: 0.0
        val maxV = pts.maxOrNull() ?: 1.0
        val span = max(0.0001, maxV - minV)
        val path = Path()
        pts.forEachIndexed { idx, v ->
            val x = (idx.toFloat() / (pts.size - 1)) * size.width
            val y = size.height - (((v - minV) / span).toFloat() * (size.height - 4f)) - 2f
            if (idx == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        drawPath(
            path = path,
            color = color,
            style = Stroke(width = 2.2f, cap = StrokeCap.Round, join = StrokeJoin.Round)
        )
    }
}

@Composable
fun MainPriceChart(
    asset: Asset,
    timeframe: Timeframe,
    chartType: ChartType,
    showMA: Boolean,
    modifier: Modifier = Modifier
) {
    val bars = asset.history.takeLast(timeframe.bars)
    var hoverIdx by remember(asset.symbol, timeframe) { mutableStateOf<Int?>(null) }
    val displayBar = hoverIdx?.let { bars.getOrNull(it) } ?: bars.lastOrNull()
    val barColor = if (displayBar != null && displayBar.c >= displayBar.o) PulseColors.Green else PulseColors.Red

    Column(modifier = modifier) {
        // OHLCV Strip
        if (displayBar != null) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0x09FFFFFF), RoundedCornerShape(9.dp))
                    .border(1.dp, PulseColors.Border, RoundedCornerShape(9.dp))
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                OhlcTag("O", Formatters.formatAssetPrice(asset, displayBar.o), if (hoverIdx != null) barColor else PulseColors.TextPrimary)
                OhlcTag("H", Formatters.formatAssetPrice(asset, displayBar.h), if (hoverIdx != null) barColor else PulseColors.Green)
                OhlcTag("L", Formatters.formatAssetPrice(asset, displayBar.l), if (hoverIdx != null) barColor else PulseColors.Red)
                OhlcTag("C", Formatters.formatAssetPrice(asset, displayBar.c), if (hoverIdx != null) barColor else PulseColors.Gold)
            }
        }

        Spacer(Modifier.height(8.dp))

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(230.dp)
                .pointerInput(bars.size) {
                    detectTapGestures(
                        onPress = { offset ->
                            if (bars.isNotEmpty()) {
                                val step = size.width.toFloat() / bars.size
                                hoverIdx = (offset.x / step).toInt().coerceIn(0, bars.lastIndex)
                                tryAwaitRelease()
                                hoverIdx = null
                            }
                        }
                    )
                }
                .pointerInput(bars.size) {
                    detectHorizontalDragGestures(
                        onDragEnd = { hoverIdx = null },
                        onDragCancel = { hoverIdx = null }
                    ) { change, _ ->
                        change.consume()
                        if (bars.isNotEmpty()) {
                            val step = size.width.toFloat() / bars.size
                            hoverIdx = (change.position.x / step).toInt().coerceIn(0, bars.lastIndex)
                        }
                    }
                }
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                if (bars.isEmpty()) return@Canvas
                val padL = 8f
                val padR = 12f
                val padT = 12f
                val padB = 12f
                val volH = 38f
                val plotW = size.width - padL - padR
                val plotH = max(60f, size.height - padT - padB - volH - 10f)

                var maxP = bars.maxOf { it.h }
                var minP = bars.minOf { it.l }
                val rangePad = (maxP - minP) * 0.1
                maxP += if (rangePad == 0.0) 1.0 else rangePad
                minP -= if (rangePad == 0.0) 1.0 else rangePad
                val span = max(0.0001, maxP - minP)
                val maxVol = max(1L, bars.maxOf { it.v }).toFloat()

                fun yFor(p: Double): Float = padT + (((maxP - p) / span) * plotH).toFloat()
                val stepX = plotW / bars.size

                // Subtle horizontal grid
                for (i in 0..4) {
                    val y = padT + (plotH / 4f) * i
                    drawLine(
                        color = Color(0x10FFFFFF),
                        start = Offset(padL, y),
                        end = Offset(size.width - padR, y),
                        strokeWidth = 1f
                    )
                }

                // Volume histogram
                bars.forEachIndexed { i, b ->
                    val x = padL + i * stepX
                    val barH = (b.v / maxVol) * volH
                    val isUp = b.c >= b.o
                    drawRect(
                        color = if (isUp) PulseColors.Green.copy(alpha = 0.25f) else PulseColors.Red.copy(alpha = 0.25f),
                        topLeft = Offset(x + stepX * 0.18f, size.height - padB - barH),
                        size = Size(max(2f, stepX * 0.64f), barH)
                    )
                }

                // Price series
                if (chartType == ChartType.CANDLE) {
                    bars.forEachIndexed { i, b ->
                        val cx = padL + i * stepX + stepX * 0.5f
                        val isUp = b.c >= b.o
                        val color = if (isUp) PulseColors.Green else PulseColors.Red
                        drawLine(color, Offset(cx, yFor(b.h)), Offset(cx, yFor(b.l)), strokeWidth = 2f)
                        val yO = yFor(b.o)
                        val yC = yFor(b.c)
                        val bodyTop = min(yO, yC)
                        val bodyH = max(3f, abs(yC - yO))
                        val bw = max(4f, stepX * 0.58f)
                        drawRect(color, Offset(cx - bw / 2f, bodyTop), Size(bw, bodyH))
                    }
                } else {
                    val overallUp = bars.last().c >= bars.first().o
                    val lineColor = if (overallUp) PulseColors.Green else PulseColors.Red
                    val linePath = Path()
                    bars.forEachIndexed { i, b ->
                        val cx = padL + i * stepX + stepX * 0.5f
                        val cy = yFor(b.c)
                        if (i == 0) linePath.moveTo(cx, cy) else linePath.lineTo(cx, cy)
                    }
                    drawPath(linePath, lineColor, style = Stroke(width = 3.2f, cap = StrokeCap.Round, join = StrokeJoin.Round))

                    if (chartType == ChartType.AREA) {
                        val areaPath = Path().apply {
                            addPath(linePath)
                            lineTo(padL + (bars.size - 1) * stepX + stepX * 0.5f, padT + plotH)
                            lineTo(padL + stepX * 0.5f, padT + plotH)
                            close()
                        }
                        drawPath(
                            areaPath,
                            brush = Brush.verticalGradient(
                                listOf(lineColor.copy(alpha = 0.28f), Color.Transparent),
                                startY = padT,
                                endY = padT + plotH
                            )
                        )
                    }
                }

                // MA20 dashed line
                if (showMA) {
                    val maPath = Path()
                    val period = 8
                    bars.forEachIndexed { i, _ ->
                        val slice = bars.subList(max(0, i - period + 1), i + 1)
                        val avg = slice.sumOf { it.c } / slice.size
                        val cx = padL + i * stepX + stepX * 0.5f
                        val cy = yFor(avg)
                        if (i == 0) maPath.moveTo(cx, cy) else maPath.lineTo(cx, cy)
                    }
                    drawPath(
                        maPath,
                        PulseColors.Gold,
                        style = Stroke(
                            width = 2.4f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(8f, 6f))
                        )
                    )
                }

                // Live last-price line
                val lastY = yFor(asset.price)
                drawLine(
                    color = PulseColors.Gold.copy(alpha = 0.55f),
                    start = Offset(padL, lastY),
                    end = Offset(size.width - padR, lastY),
                    strokeWidth = 1.5f,
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(5f, 5f))
                )

                // Touch crosshair
                hoverIdx?.let { idx ->
                    val snapX = padL + idx * stepX + stepX * 0.5f
                    drawLine(
                        color = Color.White.copy(alpha = 0.35f),
                        start = Offset(snapX, padT),
                        end = Offset(snapX, size.height - padB),
                        strokeWidth = 1.5f,
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(6f, 6f))
                    )
                }
            }
        }
    }
}

@Composable
private fun OhlcTag(label: String, value: String, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text("$label: ", fontSize = 10.sp, color = PulseColors.TextMuted, fontFamily = FontFamily.Monospace)
        Text(value, fontSize = 10.5.sp, color = color, fontWeight = FontWeight.SemiBold, fontFamily = FontFamily.Monospace)
    }
}

@Composable
fun FearGreedGauge(score: Int, label: String, color: Color) {
    val deg = -90f + (score / 100f) * 180f
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
        Canvas(modifier = Modifier.size(width = 220.dp, height = 124.dp)) {
            val strokeW = 24f
            val arcSize = Size(size.width - strokeW * 2, (size.width - strokeW * 2))
            val topLeft = Offset(strokeW, strokeW / 2f + 12f)
            drawArc(
                color = Color(0x18FFFFFF),
                startAngle = 180f,
                sweepAngle = 180f,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = strokeW, cap = StrokeCap.Round)
            )
            drawArc(
                brush = Brush.horizontalGradient(listOf(PulseColors.Red, PulseColors.Gold, PulseColors.Green)),
                startAngle = 180f,
                sweepAngle = 180f,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = strokeW, cap = StrokeCap.Round)
            )
            val pivot = Offset(size.width / 2f, topLeft.y + arcSize.height / 2f)
            rotate(degrees = deg, pivot = pivot) {
                val needle = Path().apply {
                    moveTo(pivot.x - 5f, pivot.y)
                    lineTo(pivot.x, pivot.y - arcSize.height / 2f + 18f)
                    lineTo(pivot.x + 5f, pivot.y)
                    close()
                }
                drawPath(needle, PulseColors.TextPrimary)
            }
            drawCircle(PulseColors.Gold, radius = 12f, center = pivot)
            drawCircle(PulseColors.Void, radius = 5f, center = pivot)
        }
        Text(
            text = score.toString(),
            fontSize = 28.sp,
            fontWeight = FontWeight.ExtraBold,
            fontFamily = FontFamily.Monospace,
            color = PulseColors.TextPrimary
        )
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = color,
            letterSpacing = 1.sp
        )
    }
}

data class DonutSlice(val label: String, val value: Double, val color: Color)

@Composable
fun AllocationDonutChart(slices: List<DonutSlice>, total: Double) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Canvas(modifier = Modifier.size(136.dp)) {
            var start = -90f
            val strokeW = 24.dp.toPx()
            val inset = strokeW / 2f
            val arcSize = Size(size.width - strokeW, size.height - strokeW)
            val denom = max(0.01, total)
            slices.forEach { s ->
                val sweep = ((s.value / denom) * 360.0).toFloat()
                drawArc(
                    color = s.color,
                    startAngle = start,
                    sweepAngle = sweep,
                    useCenter = false,
                    topLeft = Offset(inset, inset),
                    size = arcSize,
                    style = Stroke(width = strokeW)
                )
                start += sweep
            }
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            val denom = max(0.01, total)
            slices.forEach { s ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier
                                .size(8.dp)
                                .background(s.color, RoundedCornerShape(2.dp))
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(s.label, fontSize = 12.sp, color = PulseColors.TextPrimary)
                    }
                    Text(
                        "${String.format("%.1f", (s.value / denom) * 100.0)}%",
                        fontSize = 11.5.sp,
                        fontFamily = FontFamily.Monospace,
                        color = PulseColors.TextSecondary
                    )
                }
            }
        }
    }
}

@Composable
fun EquityCurveChart(currentEquity: Double) {
    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(145.dp)
    ) {
        val pts = (0 until 30).map { i ->
            if (i == 29) currentEquity
            else {
                val t = i / 29.0
                currentEquity * (0.86 + 0.14 * t + sin(i * 0.7) * 0.015)
            }
        }
        val minV = (pts.minOrNull() ?: 0.0) * 0.99
        val maxV = (pts.maxOrNull() ?: 1.0) * 1.01
        val span = max(1.0, maxV - minV)

        val line = Path()
        pts.forEachIndexed { i, v ->
            val x = (i / 29f) * (size.width - 16f) + 8f
            val y = size.height - 14f - (((v - minV) / span).toFloat() * (size.height - 28f))
            if (i == 0) line.moveTo(x, y) else line.lineTo(x, y)
        }
        val area = Path().apply {
            addPath(line)
            lineTo(size.width - 8f, size.height - 8f)
            lineTo(8f, size.height - 8f)
            close()
        }
        drawPath(
            area,
            brush = Brush.verticalGradient(listOf(PulseColors.Green.copy(alpha = 0.28f), Color.Transparent))
        )
        drawPath(line, PulseColors.Green, style = Stroke(width = 3.2f, cap = StrokeCap.Round))
    }
}
