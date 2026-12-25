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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.SegmentedPills
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun ScreenerScreen(vm: TerminalViewModel) {
    var query by remember { mutableStateOf("") }
    var market by remember { mutableStateOf("ALL") }
    var sector by remember { mutableStateOf("ALL") }
    var perf by remember { mutableStateOf("ALL") }
    var sortKey by remember { mutableStateOf("marketCap") }

    val sectors = listOf("ALL", "Technology", "Banking", "Oil & Gas", "Telecom", "Consumer", "Healthcare", "Crypto", "Commodities")

    val filtered = remember(vm.assets, query, market, sector, perf, sortKey) {
        val q = query.trim().lowercase()
        val list = vm.assets.filter { a ->
            if (q.isNotEmpty() && !a.symbol.lowercase().contains(q) && !a.name.lowercase().contains(q)) return@filter false
            if (market != "ALL" && a.market != market) return@filter false
            if (sector != "ALL" && a.sector != sector) return@filter false
            if (perf == "POS" && a.change <= 0) return@filter false
            if (perf == "NEG" && a.change >= 0) return@filter false
            true
        }
        when (sortKey) {
            "change" -> list.sortedByDescending { it.change }
            "price" -> list.sortedByDescending { Formatters.toUSD(it) }
            "volume" -> list.sortedByDescending { it.volume }
            else -> list.sortedByDescending { it.marketCap }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("Equity & Crypto Screener", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                    Text("Multi-factor filtering across all instruments", fontSize = 12.sp, color = PulseColors.TextSecondary)
                }
                Text("${filtered.size} matches", fontSize = 11.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
            }
        }

        item {
            PulseCard {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    placeholder = { Text("Filter symbol or name...", fontSize = 13.sp, color = PulseColors.TextMuted) },
                    singleLine = true,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = PulseColors.Gold,
                        unfocusedBorderColor = PulseColors.Border,
                        focusedTextColor = PulseColors.TextPrimary,
                        unfocusedTextColor = PulseColors.TextPrimary,
                        cursorColor = PulseColors.Gold
                    ),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                Text("Market", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.TextSecondary)
                Spacer(Modifier.height(4.dp))
                SegmentedPills(
                    items = listOf("ALL" to "All", "US" to "US", "Nigeria" to "NGX", "Crypto" to "Crypto"),
                    selected = market,
                    onSelect = { market = it },
                    modifier = Modifier.horizontalScroll(rememberScrollState())
                )
                Spacer(Modifier.height(10.dp))
                Text("Sector", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.TextSecondary)
                Spacer(Modifier.height(4.dp))
                SegmentedPills(
                    items = sectors.map { it to if (it == "ALL") "All" else it },
                    selected = sector,
                    onSelect = { sector = it },
                    modifier = Modifier.horizontalScroll(rememberScrollState())
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    SegmentedPills(
                        items = listOf("ALL" to "Any %", "POS" to "Gainers", "NEG" to "Losers"),
                        selected = perf,
                        onSelect = { perf = it }
                    )
                    SegmentedPills(
                        items = listOf("marketCap" to "Cap", "change" to "Change %", "volume" to "Volume", "price" to "Price"),
                        selected = sortKey,
                        onSelect = { sortKey = it }
                    )
                }
            }
        }

        item {
            PulseCard(padding = 10) {
                if (filtered.isEmpty()) {
                    Text("No instruments match your filters.", fontSize = 13.sp, color = PulseColors.TextMuted, modifier = Modifier.padding(20.dp))
                } else {
                    filtered.forEachIndexed { idx, a ->
                        val isPos = a.change >= 0
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { vm.detailSymbol = a.symbol }
                                .padding(vertical = 9.dp, horizontal = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1.3f)) {
                                Text(a.symbol, fontSize = 13.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                                Text("${a.market} · ${a.sector}", fontSize = 10.5.sp, color = PulseColors.TextSecondary)
                            }
                            Column(horizontalAlignment = Alignment.End, modifier = Modifier.weight(1f)) {
                                Text(Formatters.formatAssetPrice(a), fontSize = 12.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                                Text(
                                    Formatters.formatPct(a.change),
                                    fontSize = 11.sp,
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (isPos) PulseColors.Green else PulseColors.Red
                                )
                            }
                            Box(
                                modifier = Modifier
                                    .padding(start = 10.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0x0AFFFFFF))
                                    .border(1.dp, PulseColors.Border, RoundedCornerShape(8.dp))
                                    .clickable { vm.tradeModalSymbol = a.symbol }
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text("Trade", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.Gold)
                            }
                        }
                        if (idx < filtered.lastIndex) HorizontalDivider(color = Color(0x0AFFFFFF))
                    }
                }
            }
        }
    }
}
