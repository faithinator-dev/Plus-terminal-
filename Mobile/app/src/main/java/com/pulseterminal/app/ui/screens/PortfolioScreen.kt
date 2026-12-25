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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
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
import com.pulseterminal.app.data.CurrencyMode
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.ui.components.AllocationDonutChart
import com.pulseterminal.app.ui.components.DonutSlice
import com.pulseterminal.app.ui.components.EquityCurveChart
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

private val SLICE_COLORS = listOf(
    PulseColors.Gold, PulseColors.Green, PulseColors.Cyan, PulseColors.Purple, PulseColors.Red, Color(0xFFFB923C)
)

@Composable
fun PortfolioScreen(vm: TerminalViewModel) {
    val map = vm.assetMap()
    val rows = vm.portfolio.holdings.mapNotNull { h ->
        val a = map[h.symbol] ?: return@mapNotNull null
        val liveUSD = Formatters.toUSD(a, a.price)
        val valUSD = liveUSD * h.qty
        val costUSD = h.avgCostUSD * h.qty
        val pnlUSD = valUSD - costUSD
        val pnlPct = if (costUSD > 0) (pnlUSD / costUSD) * 100.0 else 0.0
        Triple(h, a, doubleArrayOf(liveUSD, valUSD, pnlUSD, pnlPct))
    }

    val investedUSD = rows.sumOf { it.third[1] }
    val costTotalUSD = rows.sumOf { it.first.avgCostUSD * it.first.qty }
    val totalUSD = vm.portfolio.cashUSD + investedUSD
    val totalPnlUSD = totalUSD - vm.portfolio.initialEquityUSD
    val totalPnlPct = (totalPnlUSD / vm.portfolio.initialEquityUSD) * 100.0
    val unrealizedUSD = investedUSD - costTotalUSD

    val slices = rows.mapIndexed { idx, (_, a, vals) ->
        DonutSlice(a.symbol, vals[1], SLICE_COLORS[idx % SLICE_COLORS.size])
    } + DonutSlice("Cash", vm.portfolio.cashUSD, Color(0xFF475569))

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Portfolio & Execution Desk", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Text("Multi-currency valuation engine (FX: ₦1,550 / $1.00)", fontSize = 12.sp, color = PulseColors.TextSecondary)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("USD", fontSize = 12.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                        Switch(
                            checked = vm.currency == CurrencyMode.NGN,
                            onCheckedChange = { vm.toggleCurrency() },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = PulseColors.Void,
                                checkedTrackColor = PulseColors.Green
                            )
                        )
                        Text("NGN (₦)", fontSize = 12.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                    }
                    Button(
                        onClick = { vm.tradeModalSymbol = vm.selectedSymbol },
                        colors = ButtonDefaults.buttonColors(containerColor = PulseColors.Gold, contentColor = PulseColors.Void)
                    ) {
                        Text("+ Add Trade", fontWeight = FontWeight.Bold, fontSize = 12.5.sp)
                    }
                }
            }
        }

        // 2x2 KPIs
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiTile(
                        "Total Net Equity",
                        Formatters.formatPortfolioMoney(totalUSD, vm.currency),
                        "${if (totalPnlUSD >= 0) "+" else ""}${Formatters.formatPct(totalPnlPct)}",
                        if (totalPnlUSD >= 0) PulseColors.Green else PulseColors.Red,
                        Modifier.weight(1f)
                    )
                    KpiTile(
                        "Invested Value",
                        Formatters.formatPortfolioMoney(investedUSD, vm.currency),
                        "${rows.size} Positions",
                        PulseColors.TextSecondary,
                        Modifier.weight(1f)
                    )
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiTile(
                        "Buying Power",
                        Formatters.formatPortfolioMoney(vm.portfolio.cashUSD, vm.currency),
                        "Instant Cash",
                        PulseColors.Gold,
                        Modifier.weight(1f)
                    )
                    KpiTile(
                        "Unrealized P&L",
                        "${if (unrealizedUSD >= 0) "+" else ""}${Formatters.formatPortfolioMoney(unrealizedUSD, vm.currency)}",
                        "Live Mark",
                        if (unrealizedUSD >= 0) PulseColors.Green else PulseColors.Red,
                        Modifier.weight(1f)
                    )
                }
            }
        }

        item {
            PulseCard {
                Text("Asset Allocation", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Spacer(Modifier.height(10.dp))
                AllocationDonutChart(slices = slices, total = totalUSD)
            }
        }

        item {
            PulseCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("30-Day Equity Curve", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                    Text("Alpha +14.2%", fontSize = 11.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.Green)
                }
                Spacer(Modifier.height(8.dp))
                EquityCurveChart(currentEquity = totalUSD)
            }
        }

        item {
            PulseCard(padding = 12) {
                Text("Open Holdings", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Spacer(Modifier.height(8.dp))
                rows.forEachIndexed { idx, (h, a, vals) ->
                    val isPos = vals[2] >= 0
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { vm.detailSymbol = a.symbol }
                            .padding(vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1.2f)) {
                            Text(a.symbol, fontSize = 13.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                            Text("${h.qty} units", fontSize = 11.sp, color = PulseColors.TextSecondary, fontFamily = FontFamily.Monospace)
                        }
                        Column(horizontalAlignment = Alignment.End, modifier = Modifier.weight(1.2f)) {
                            Text(Formatters.formatPortfolioMoney(vals[1], vm.currency), fontSize = 12.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                            Text(
                                "${if (isPos) "+" else ""}${Formatters.formatPortfolioMoney(vals[2], vm.currency)} (${Formatters.formatPct(vals[3])})",
                                fontSize = 10.5.sp,
                                fontFamily = FontFamily.Monospace,
                                color = if (isPos) PulseColors.Green else PulseColors.Red
                            )
                        }
                        Box(
                            modifier = Modifier
                                .padding(start = 8.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(Color(0x0AFFFFFF))
                                .border(1.dp, PulseColors.Border, RoundedCornerShape(8.dp))
                                .clickable { vm.tradeModalSymbol = a.symbol }
                                .padding(horizontal = 8.dp, vertical = 5.dp)
                        ) {
                            Text("Trade", fontSize = 10.5.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.Gold)
                        }
                    }
                    if (idx < rows.lastIndex) HorizontalDivider(color = Color(0x0AFFFFFF))
                }
            }
        }
    }
}

@Composable
private fun KpiTile(label: String, value: String, sub: String, subColor: Color, modifier: Modifier = Modifier) {
    PulseCard(padding = 12, modifier = modifier) {
        Text(label, fontSize = 11.sp, color = PulseColors.TextSecondary)
        Spacer(Modifier.height(4.dp))
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary, maxLines = 1)
        Spacer(Modifier.height(2.dp))
        Text(sub, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, fontFamily = FontFamily.Monospace, color = subColor)
    }
}
