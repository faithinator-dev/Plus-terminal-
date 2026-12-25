package com.pulseterminal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.RestartAlt
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.Speed
import androidx.compose.material.icons.outlined.SwapHoriz
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.CurrencyMode
import com.pulseterminal.app.data.MarketData
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.SegmentedPills
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun SettingsScreen(vm: TerminalViewModel) {
    var confirmReset by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column {
                Text("Terminal Settings", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                Text("Preferences persist locally on this device", fontSize = 11.5.sp, color = PulseColors.TextSecondary)
            }
        }

        item {
            PulseCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Outlined.SwapHoriz, contentDescription = null, tint = PulseColors.Gold, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text("Reporting Currency", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                            Text("FX peg: $1 = ₦${MarketData.FX_RATE.toInt()}", fontSize = 11.sp, color = PulseColors.TextSecondary, fontFamily = FontFamily.Monospace)
                        }
                    }
                    SegmentedPills(
                        items = listOf(CurrencyMode.USD to "USD", CurrencyMode.NGN to "NGN"),
                        selected = vm.currency,
                        onSelect = { if (it != vm.currency) vm.toggleCurrency() }
                    )
                }
            }
        }

        item {
            PulseCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Speed, contentDescription = null, tint = PulseColors.Cyan, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(10.dp))
                    Column {
                        Text("Live Feed Tick Interval", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                        Text("Controls real-time simulated price updates", fontSize = 11.sp, color = PulseColors.TextSecondary)
                    }
                }
                Spacer(Modifier.height(10.dp))
                SegmentedPills(
                    items = listOf(1500L to "1.5s Fast", 3000L to "3.0s Eco", 0L to "Paused"),
                    selected = vm.tickSpeedMs,
                    onSelect = { vm.setTickSpeed(it) },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        item {
            PulseCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Outlined.Schedule, contentDescription = null, tint = if (vm.marketOpen) PulseColors.Green else PulseColors.Red, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text("Market Session Status", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                            Text(
                                if (vm.marketOpen) "Session open — ticks streaming" else "Session closed — feed halted",
                                fontSize = 11.sp,
                                color = PulseColors.TextSecondary
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (vm.marketOpen) PulseColors.GreenDim else PulseColors.RedDim)
                            .border(
                                1.dp,
                                if (vm.marketOpen) PulseColors.Green.copy(alpha = 0.4f) else PulseColors.Red.copy(alpha = 0.4f),
                                RoundedCornerShape(8.dp)
                            )
                            .clickable { vm.toggleMarketSession() }
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text(
                            if (vm.marketOpen) "Pause" else "Resume",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (vm.marketOpen) PulseColors.Green else PulseColors.Red
                        )
                    }
                }
            }
        }

        item {
            PulseCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Outlined.RestartAlt, contentDescription = null, tint = PulseColors.Red, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text("Reset Terminal Data", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                            Text("Restores default $10K paper portfolio, watchlist & alerts", fontSize = 11.sp, color = PulseColors.TextSecondary)
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(PulseColors.RedDim)
                            .border(1.dp, PulseColors.Red.copy(alpha = 0.4f), RoundedCornerShape(8.dp))
                            .clickable { confirmReset = true }
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text("Reset", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.Red)
                    }
                }
            }
        }

        item {
            PulseCard {
                Text("About Pulse Terminal", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Spacer(Modifier.height(4.dp))
                Text(
                    "Android Native Edition · Jetpack Compose + Material 3\nTracking 127 instruments across NYSE/NASDAQ (83), Nigeria NGX (22), and Crypto & Commodities (22). Prices are simulated locally for paper trading and education.",
                    fontSize = 11.5.sp,
                    color = PulseColors.TextSecondary,
                    lineHeight = 16.5.sp
                )
            }
        }
    }

    if (confirmReset) {
        AlertDialog(
            onDismissRequest = { confirmReset = false },
            containerColor = PulseColors.CardElevated,
            title = { Text("Reset Terminal Data?", color = PulseColors.TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Text(
                    "This clears your saved watchlist, price alerts, currency mode, and paper trading positions and restores defaults.",
                    color = PulseColors.TextSecondary,
                    fontSize = 13.sp
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        confirmReset = false
                        vm.resetTerminalData()
                    },
                    colors = ButtonDefaults.textButtonColors(contentColor = PulseColors.Red)
                ) {
                    Text("Reset Everything", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { confirmReset = false },
                    colors = ButtonDefaults.textButtonColors(contentColor = PulseColors.TextSecondary)
                ) {
                    Text("Cancel")
                }
            }
        )
    }
}
