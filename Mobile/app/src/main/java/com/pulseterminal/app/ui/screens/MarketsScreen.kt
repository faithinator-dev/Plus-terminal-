package com.pulseterminal.app.ui.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.ui.components.AssetListRow
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.SegmentedPills
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun MarketsScreen(vm: TerminalViewModel) {
    var cat by remember { mutableStateOf("ALL") }
    val filtered = remember(vm.assets, cat) {
        vm.assets.filter { cat == "ALL" || it.market == cat }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Global Markets Directory", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                Text("US Equities, Nigerian Exchange (NGX), Crypto & Commodities", fontSize = 12.sp, color = PulseColors.TextSecondary)
                SegmentedPills(
                    items = listOf(
                        "ALL" to "All (${vm.assets.size})",
                        "US" to "US",
                        "Nigeria" to "NGX",
                        "Crypto" to "Crypto & Cmdty"
                    ),
                    selected = cat,
                    onSelect = { cat = it },
                    modifier = Modifier
                        .padding(top = 4.dp)
                        .horizontalScroll(rememberScrollState())
                )
            }
        }

        item {
            PulseCard(padding = 10) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    filtered.forEachIndexed { idx, a ->
                        AssetListRow(
                            asset = a,
                            starred = vm.watchlist.contains(a.symbol),
                            showSparkline = true,
                            onClick = { vm.detailSymbol = a.symbol },
                            onToggleStar = { vm.toggleWatchlist(a.symbol) }
                        )
                        if (idx < filtered.lastIndex) {
                            HorizontalDivider(color = Color(0x0AFFFFFF))
                        }
                    }
                }
            }
        }
    }
}
