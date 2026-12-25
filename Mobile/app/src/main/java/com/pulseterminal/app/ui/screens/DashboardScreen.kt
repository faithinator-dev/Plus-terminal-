package com.pulseterminal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Star
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.ChartType
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.MarketData
import com.pulseterminal.app.data.MoversTab
import com.pulseterminal.app.data.Timeframe
import com.pulseterminal.app.ui.components.AssetListRow
import com.pulseterminal.app.ui.components.FearGreedGauge
import com.pulseterminal.app.ui.components.MainPriceChart
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.SegmentedPills
import com.pulseterminal.app.ui.components.Sparkline
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel
import kotlin.math.abs

@Composable
fun DashboardScreen(vm: TerminalViewModel) {
    val activeAsset = vm.findAsset(vm.selectedSymbol) ?: vm.assets.first()
    val map = vm.assetMap()

    val movers = when (vm.moversTab) {
        MoversTab.GAINERS -> vm.assets.sortedByDescending { it.change }
        MoversTab.LOSERS -> vm.assets.sortedBy { it.change }
        MoversTab.ACTIVE -> vm.assets.sortedByDescending { it.volume }
    }.take(8)

    val posCount = vm.assets.count { it.change >= 0 }
    val fgScore = (35 + ((posCount.toDouble() / vm.assets.size) * 55)).toInt().coerceIn(14, 94)
    val (fgLabel, fgColor) = when {
        fgScore >= 75 -> "EXTREME GREED" to PulseColors.Green
        fgScore >= 56 -> "GREED" to PulseColors.Green
        fgScore <= 25 -> "EXTREME FEAR" to PulseColors.Red
        fgScore <= 44 -> "FEAR" to PulseColors.Red
        else -> "NEUTRAL" to PulseColors.Gold
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Horizontal Macro Indices Strip
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                vm.indices.forEach { idx ->
                    val isPos = idx.change >= 0
                    PulseCard(
                        padding = 12,
                        modifier = Modifier
                            .width(158.dp)
                            .clickable { vm.selectChartStock(idx.linkSym) }
                    ) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(idx.name, fontSize = 11.sp, color = PulseColors.TextSecondary, fontWeight = FontWeight.SemiBold)
                            Text(idx.tag, fontSize = 9.sp, color = PulseColors.TextMuted, fontFamily = FontFamily.Monospace)
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(
                            Formatters.formatIndexPrice(idx),
                            fontSize = 15.5.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            color = PulseColors.TextPrimary
                        )
                        Spacer(Modifier.height(4.dp))
                        Row(
                            Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.Bottom
                        ) {
                            Text(
                                Formatters.formatPct(idx.change),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                fontFamily = FontFamily.Monospace,
                                color = if (isPos) PulseColors.Green else PulseColors.Red
                            )
                            Sparkline(idx.history, isPos, modifier = Modifier.width(56.dp).height(22.dp))
                        }
                    }
                }
            }
        }

        // Main Interactive Chart Card
        item {
            val isPos = activeAsset.change >= 0
            val starred = vm.watchlist.contains(activeAsset.symbol)
            PulseCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(activeAsset.name, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                            IconButton(
                                onClick = { vm.toggleWatchlist(activeAsset.symbol) },
                                modifier = Modifier.height(28.dp).width(28.dp)
                            ) {
                                Icon(
                                    if (starred) Icons.Outlined.Star else Icons.Outlined.StarOutline,
                                    contentDescription = "Star",
                                    tint = if (starred) PulseColors.Gold else PulseColors.TextMuted
                                )
                            }
                        }
                        Text(
                            "${activeAsset.symbol} · ${activeAsset.market} · ${activeAsset.sector}",
                            fontSize = 11.sp,
                            color = PulseColors.TextSecondary
                        )
                        Spacer(Modifier.height(4.dp))
                        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(
                                Formatters.formatAssetPrice(activeAsset),
                                fontSize = 22.sp,
                                fontWeight = FontWeight.ExtraBold,
                                fontFamily = FontFamily.Monospace,
                                color = PulseColors.TextPrimary
                            )
                            Text(
                                Formatters.formatPct(activeAsset.change),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace,
                                color = if (isPos) PulseColors.Green else PulseColors.Red
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .border(1.dp, PulseColors.Border, RoundedCornerShape(8.dp))
                            .clickable { vm.detailSymbol = activeAsset.symbol }
                            .padding(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Text("Details", fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.Gold)
                    }
                }

                Spacer(Modifier.height(10.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    SegmentedPills(
                        items = Timeframe.entries.map { it to it.label },
                        selected = vm.timeframe,
                        onSelect = { vm.timeframe = it }
                    )
                    SegmentedPills(
                        items = ChartType.entries.map { it to it.label },
                        selected = vm.chartType,
                        onSelect = { vm.chartType = it }
                    )
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(9.dp))
                            .background(if (vm.showMA) PulseColors.GoldDim else Color(0x0AFFFFFF))
                            .border(1.dp, if (vm.showMA) PulseColors.BorderGold else PulseColors.Border, RoundedCornerShape(9.dp))
                            .clickable { vm.showMA = !vm.showMA }
                            .padding(horizontal = 10.dp, vertical = 7.dp)
                    ) {
                        Text(
                            if (vm.showMA) "MA20: ON" else "MA20: OFF",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (vm.showMA) PulseColors.Gold else PulseColors.TextSecondary
                        )
                    }
                }

                Spacer(Modifier.height(10.dp))

                MainPriceChart(
                    asset = activeAsset,
                    timeframe = vm.timeframe,
                    chartType = vm.chartType,
                    showMA = vm.showMA
                )
                Text(
                    "Drag horizontally across chart to scrub OHLCV candles",
                    fontSize = 10.5.sp,
                    color = PulseColors.TextMuted,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
        }

        // Live Market Movers
        item {
            PulseCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Live Market Movers", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                    SegmentedPills(
                        items = MoversTab.entries.map { it to it.label },
                        selected = vm.moversTab,
                        onSelect = { vm.moversTab = it }
                    )
                }
                Spacer(Modifier.height(8.dp))
                movers.forEachIndexed { idx, a ->
                    AssetListRow(
                        asset = a,
                        starred = vm.watchlist.contains(a.symbol),
                        onClick = { vm.selectChartStock(a.symbol) },
                        onToggleStar = { vm.toggleWatchlist(a.symbol) }
                    )
                    if (idx < movers.lastIndex) {
                        HorizontalDivider(color = Color(0x0AFFFFFF))
                    }
                }
            }
        }

        // Sector Heatmap
        item {
            PulseCard {
                Text("Market Cap & Sector Heatmap", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Text("Tap any tile to inspect fundamentals", fontSize = 11.5.sp, color = PulseColors.TextSecondary)
                Spacer(Modifier.height(10.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    MarketData.HEAT_ROWS.forEach { row ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            row.forEach { pick ->
                                val a = map[pick.sym]
                                if (a != null) {
                                    val intensity = (abs(a.change) * 0.22 + 0.18).coerceIn(0.2, 0.85).toFloat()
                                    val bg = if (a.change >= 0) Color(0xFF00D282).copy(alpha = intensity) else Color(0xFFEB3052).copy(alpha = intensity)
                                    Column(
                                        modifier = Modifier
                                            .weight(pick.weight)
                                            .height(54.dp)
                                            .clip(RoundedCornerShape(9.dp))
                                            .background(bg)
                                            .border(1.dp, Color(0x18FFFFFF), RoundedCornerShape(9.dp))
                                            .clickable { vm.detailSymbol = a.symbol }
                                            .padding(horizontal = 8.dp, vertical = 6.dp),
                                        verticalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(a.symbol, fontSize = 10.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = Color.White, maxLines = 1)
                                        Text(Formatters.formatPct(a.change), fontSize = 10.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = Color.White)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Fear & Greed Index
        item {
            PulseCard {
                Text("Fear & Greed Index", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Text("Multi-factor liquidity & momentum", fontSize = 11.5.sp, color = PulseColors.TextSecondary)
                Spacer(Modifier.height(8.dp))
                FearGreedGauge(score = fgScore, label = fgLabel, color = fgColor)
                Spacer(Modifier.height(12.dp))
                HorizontalDivider(color = PulseColors.Border)
                Spacer(Modifier.height(10.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Prev Close: 64", fontSize = 11.5.sp, color = PulseColors.TextSecondary, fontFamily = FontFamily.Monospace)
                    Text("1W Ago: 59", fontSize = 11.5.sp, color = PulseColors.TextSecondary, fontFamily = FontFamily.Monospace)
                    Text("1M Ago: 51", fontSize = 11.5.sp, color = PulseColors.TextSecondary, fontFamily = FontFamily.Monospace)
                }
            }
        }
    }
}
