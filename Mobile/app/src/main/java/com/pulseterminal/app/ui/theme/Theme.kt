package com.pulseterminal.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object PulseColors {
    val Void = Color(0xFF04060C)
    val Navy = Color(0xFF080D1A)
    val Sidebar = Color(0xFF060A14)
    val Card = Color(0xFF0E1526)
    val CardElevated = Color(0xFF131C32)
    val Border = Color(0x18FFFFFF)
    val BorderGold = Color(0x59F5C451)

    val TextPrimary = Color(0xFFF4F7FB)
    val TextSecondary = Color(0xFF94A3B8)
    val TextMuted = Color(0xFF64748B)

    val Green = Color(0xFF00F59B)
    val GreenDim = Color(0x2400F59B)
    val Red = Color(0xFFFF3B5C)
    val RedDim = Color(0x24FF3B5C)
    val Gold = Color(0xFFF5C451)
    val GoldDim = Color(0x26F5C451)
    val Cyan = Color(0xFF38BDF8)
    val Purple = Color(0xFFA78BFA)
}

private val PulseDarkScheme = darkColorScheme(
    primary = PulseColors.Gold,
    onPrimary = PulseColors.Void,
    secondary = PulseColors.Green,
    onSecondary = PulseColors.Void,
    tertiary = PulseColors.Cyan,
    background = PulseColors.Void,
    onBackground = PulseColors.TextPrimary,
    surface = PulseColors.Card,
    onSurface = PulseColors.TextPrimary,
    surfaceVariant = PulseColors.CardElevated,
    onSurfaceVariant = PulseColors.TextSecondary,
    error = PulseColors.Red,
    onError = Color.White,
    outline = PulseColors.Border,
)

@Composable
fun PulseTerminalTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = PulseDarkScheme,
        content = content
    )
}
