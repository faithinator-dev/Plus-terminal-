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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Send
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.AiChatMessage
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun AiAnalystScreen(vm: TerminalViewModel) {
    var draft by remember { mutableStateOf("") }
    val listState = rememberLazyListState()

    val quickPrompts = listOf(
        "Analyse NVDA",
        "Should I buy MTNN?",
        "Analyse BTC",
        "Analyse DANGCEM",
        "Analyse AAPL",
        "Portfolio health check"
    )

    LaunchedEffect(vm.aiMessages.size) {
        if (vm.aiMessages.isNotEmpty()) {
            listState.animateScrollToItem(vm.aiMessages.lastIndex)
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Outlined.AutoAwesome, contentDescription = null, tint = PulseColors.Gold, modifier = Modifier.size(18.dp))
                Text("Pulse AI Analyst", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
            }
            Text(
                "Instant technical, valuation & portfolio telemetry briefings",
                fontSize = 11.5.sp,
                color = PulseColors.TextSecondary
            )
            Spacer(Modifier.height(10.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                quickPrompts.forEach { prompt ->
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0x0DFFFFFF))
                            .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                            .clickable { vm.sendAiPrompt(prompt) }
                            .padding(horizontal = 11.dp, vertical = 6.dp)
                    ) {
                        Text(prompt, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.Gold)
                    }
                }
            }
        }

        HorizontalDivider(color = PulseColors.Border)

        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(vm.aiMessages, key = { it.id }) { msg ->
                AiMessageBubble(msg = msg, vm = vm)
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(PulseColors.Sidebar)
                .border(1.dp, PulseColors.Border)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                placeholder = { Text("Ask about any ticker or your portfolio…", fontSize = 12.5.sp, color = PulseColors.TextMuted) },
                singleLine = true,
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = PulseColors.BorderGold,
                    unfocusedBorderColor = PulseColors.Border,
                    focusedTextColor = PulseColors.TextPrimary,
                    unfocusedTextColor = PulseColors.TextPrimary,
                    focusedContainerColor = PulseColors.Card,
                    unfocusedContainerColor = PulseColors.Card,
                    cursorColor = PulseColors.Gold
                )
            )
            IconButton(
                onClick = {
                    if (draft.isNotBlank()) {
                        vm.sendAiPrompt(draft)
                        draft = ""
                    }
                },
                modifier = Modifier
                    .size(46.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(PulseColors.Gold)
            ) {
                Icon(Icons.Outlined.Send, contentDescription = "Send", tint = PulseColors.Void, modifier = Modifier.size(19.dp))
            }
        }
    }
}

@Composable
private fun AiMessageBubble(msg: AiChatMessage, vm: TerminalViewModel) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start
    ) {
        val bubbleBg = if (msg.isUser) PulseColors.GoldDim else PulseColors.Card
        val bubbleBorder = if (msg.isUser) PulseColors.BorderGold else PulseColors.Border

        Column(
            modifier = Modifier
                .widthIn(max = 310.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(bubbleBg)
                .border(1.dp, bubbleBorder, RoundedCornerShape(14.dp))
                .padding(12.dp)
        ) {
            when {
                msg.isUser -> {
                    Text(msg.text, fontSize = 13.sp, color = PulseColors.TextPrimary, fontWeight = FontWeight.Medium)
                }

                msg.kind == "typing" -> {
                    Text(
                        "Synthesizing live orderflow & technicals…",
                        fontSize = 12.sp,
                        color = PulseColors.Gold,
                        fontFamily = FontFamily.Monospace
                    )
                }

                msg.kind == "welcome" -> {
                    Text(
                        "Pulse Quantitative Desk Ready",
                        fontSize = 13.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = PulseColors.Gold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Ask me to analyse any of the 127 US, Nigeria NGX, Crypto, or Commodity instruments—or request a live portfolio health check.",
                        fontSize = 12.sp,
                        color = PulseColors.TextSecondary,
                        lineHeight = 17.sp
                    )
                }

                msg.kind == "portfolio" -> {
                    val map = vm.assetMap()
                    val investedUSD = vm.portfolio.holdings.sumOf { h ->
                        val a = map[h.symbol]
                        if (a != null) Formatters.toUSD(a, a.price) * h.qty else 0.0
                    }
                    val totalUSD = vm.portfolio.cashUSD + investedUSD
                    val pnlUSD = totalUSD - vm.portfolio.initialEquityUSD
                    val pnlPct = if (vm.portfolio.initialEquityUSD > 0) (pnlUSD / vm.portfolio.initialEquityUSD) * 100.0 else 0.0
                    val cashWeight = if (totalUSD > 0) (vm.portfolio.cashUSD / totalUSD) * 100.0 else 0.0
                    val isPos = pnlUSD >= 0

                    Text("Portfolio Health Check", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                    Spacer(Modifier.height(6.dp))
                    StatLine("Total Equity", Formatters.formatPortfolioMoney(totalUSD, vm.currency), PulseColors.TextPrimary)
                    StatLine(
                        "Net P&L",
                        "${if (isPos) "+" else ""}${Formatters.formatPortfolioMoney(pnlUSD, vm.currency)} (${Formatters.formatPct(pnlPct)})",
                        if (isPos) PulseColors.Green else PulseColors.Red
                    )
                    StatLine("Cash Reserve", "${String.format("%.1f", cashWeight)}% (${Formatters.formatPortfolioMoney(vm.portfolio.cashUSD, vm.currency)})", PulseColors.Cyan)
                    StatLine("Active Positions", "${vm.portfolio.holdings.size} instruments", PulseColors.TextPrimary)
                    Spacer(Modifier.height(6.dp))
                    Text(
                        if (cashWeight > 25) "Verdict: Dry powder is elevated. Consider scaling selectively into high-momentum leaders on pullbacks."
                        else "Verdict: Portfolio is actively deployed. Maintain trailing alerts to lock in unrealized gains.",
                        fontSize = 11.5.sp,
                        color = PulseColors.TextSecondary,
                        lineHeight = 16.sp
                    )
                }

                msg.kind == "asset" && msg.assetSymbol != null -> {
                    val a = vm.findAsset(msg.assetSymbol)
                    if (a != null) {
                        val isPos = a.change >= 0
                        val support = a.price * 0.945
                        val resistance = a.price * 1.062
                        val verdict = when {
                            a.change >= 2.0 -> "ACCUMULATE ON DIPS"
                            a.change <= -2.0 -> "WAIT FOR BASE"
                            else -> "NEUTRAL / HOLD"
                        }
                        val verdictColor = when {
                            a.change >= 2.0 -> PulseColors.Green
                            a.change <= -2.0 -> PulseColors.Red
                            else -> PulseColors.Gold
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("${a.symbol} · ${a.market}", fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                            Text(Formatters.formatAssetPrice(a), fontSize = 13.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                        }
                        Spacer(Modifier.height(6.dp))
                        StatLine("Primary Trend", if (isPos) "Bullish (${Formatters.formatPct(a.change)})" else "Bearish (${Formatters.formatPct(a.change)})", if (isPos) PulseColors.Green else PulseColors.Red)
                        StatLine("Support / Res.", "${Formatters.formatAssetPrice(a, support)} / ${Formatters.formatAssetPrice(a, resistance)}", PulseColors.TextPrimary)
                        StatLine("Risk / Beta", "${a.beta}x · P/E ${a.pe}", PulseColors.Cyan)
                        StatLine("Verdict", verdict, verdictColor)
                        Spacer(Modifier.height(10.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .border(1.dp, PulseColors.Border, RoundedCornerShape(8.dp))
                                    .background(Color(0x0DFFFFFF))
                                    .clickable { vm.selectChartStock(a.symbol) }
                                    .padding(vertical = 7.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("Open Chart", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                            }
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(PulseColors.Gold)
                                    .clickable { vm.tradeModalSymbol = a.symbol }
                                    .padding(vertical = 7.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("Trade", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.Void)
                            }
                        }
                    }
                }

                else -> {
                    Text(msg.text, fontSize = 12.5.sp, color = PulseColors.TextPrimary)
                }
            }
        }
    }
}

@Composable
private fun StatLine(label: String, value: String, valueColor: Color) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, fontSize = 11.sp, color = PulseColors.TextSecondary)
        Spacer(Modifier.width(8.dp))
        Text(value, fontSize = 11.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = valueColor)
    }
}
