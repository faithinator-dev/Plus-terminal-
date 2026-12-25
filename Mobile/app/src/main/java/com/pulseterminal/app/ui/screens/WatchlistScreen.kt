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
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.NotificationsActive
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import com.pulseterminal.app.data.AlertCondition
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.TerminalTab
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.Sparkline
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun WatchlistScreen(vm: TerminalViewModel) {
    val map = vm.assetMap()
    val watchedAssets = vm.watchlist.mapNotNull { map[it] }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        "Watchlist & Alerts",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = PulseColors.TextPrimary
                    )
                    Text(
                        "${watchedAssets.size} pinned · ${vm.alerts.size} active alert${if (vm.alerts.size == 1) "" else "s"}",
                        fontSize = 11.5.sp,
                        color = PulseColors.TextSecondary
                    )
                }
                Button(
                    onClick = { vm.alertModalSymbol = vm.selectedSymbol },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = PulseColors.Gold,
                        contentColor = PulseColors.Void
                    ),
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Icon(
                        Icons.Outlined.NotificationsActive,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text("Set Price Alert", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        item {
            PulseCard {
                Text(
                    "Pinned Instruments",
                    fontSize = 14.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = PulseColors.TextPrimary
                )
                Spacer(Modifier.height(8.dp))
                if (watchedAssets.isEmpty()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 26.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            Icons.Outlined.StarOutline,
                            contentDescription = null,
                            tint = PulseColors.TextMuted,
                            modifier = Modifier.size(34.dp)
                        )
                        Spacer(Modifier.height(8.dp))
                        Text(
                            "Your watchlist is empty",
                            fontSize = 13.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = PulseColors.TextPrimary
                        )
                        Text(
                            "Star any instrument in Markets or Screener to track it here.",
                            fontSize = 11.5.sp,
                            color = PulseColors.TextSecondary
                        )
                        Spacer(Modifier.height(12.dp))
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .border(1.dp, PulseColors.BorderGold, RoundedCornerShape(8.dp))
                                .background(PulseColors.GoldDim)
                                .clickable { vm.navigateTo(TerminalTab.MARKETS) }
                                .padding(horizontal = 14.dp, vertical = 7.dp)
                        ) {
                            Text(
                                "Browse Markets",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = PulseColors.Gold
                            )
                        }
                    }
                } else {
                    watchedAssets.forEachIndexed { idx, a ->
                        val isPos = a.change >= 0
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable { vm.detailSymbol = a.symbol }
                                .padding(vertical = 9.dp, horizontal = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1.25f)) {
                                Text(
                                    a.symbol,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace,
                                    color = PulseColors.TextPrimary
                                )
                                Text(
                                    "${a.name} · ${a.market}",
                                    fontSize = 11.sp,
                                    color = PulseColors.TextSecondary,
                                    maxLines = 1
                                )
                            }
                            Sparkline(
                                history = a.history,
                                isPos = isPos,
                                modifier = Modifier
                                    .width(52.dp)
                                    .height(22.dp)
                                    .padding(horizontal = 4.dp)
                            )
                            Column(
                                horizontalAlignment = Alignment.End,
                                modifier = Modifier.weight(0.95f)
                            ) {
                                Text(
                                    Formatters.formatAssetPrice(a),
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    fontFamily = FontFamily.Monospace,
                                    color = PulseColors.TextPrimary
                                )
                                Text(
                                    Formatters.formatPct(a.change),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    fontFamily = FontFamily.Monospace,
                                    color = if (isPos) PulseColors.Green else PulseColors.Red
                                )
                            }
                            IconButton(
                                onClick = { vm.alertModalSymbol = a.symbol },
                                modifier = Modifier.size(30.dp)
                            ) {
                                Icon(
                                    Icons.Outlined.NotificationsActive,
                                    contentDescription = "Set Alert",
                                    tint = PulseColors.Gold,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                            IconButton(
                                onClick = { vm.toggleWatchlist(a.symbol) },
                                modifier = Modifier.size(30.dp)
                            ) {
                                Icon(
                                    Icons.Outlined.DeleteOutline,
                                    contentDescription = "Remove",
                                    tint = PulseColors.TextMuted,
                                    modifier = Modifier.size(17.dp)
                                )
                            }
                        }
                        if (idx < watchedAssets.lastIndex) {
                            HorizontalDivider(color = Color(0x0AFFFFFF))
                        }
                    }
                }
            }
        }

        item {
            PulseCard {
                Text(
                    "Active Price Alerts",
                    fontSize = 14.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = PulseColors.TextPrimary
                )
                Text(
                    "Triggers automatically on live simulated feed ticks",
                    fontSize = 11.5.sp,
                    color = PulseColors.TextSecondary
                )
                Spacer(Modifier.height(10.dp))
                if (vm.alerts.isEmpty()) {
                    Text(
                        "No armed alerts. Tap Set Price Alert to monitor a level.",
                        fontSize = 12.sp,
                        color = PulseColors.TextMuted,
                        modifier = Modifier.padding(vertical = 12.dp)
                    )
                } else {
                    vm.alerts.forEachIndexed { idx, al ->
                        val asset = map[al.symbol]
                        val isAbove = al.condition == AlertCondition.ABOVE
                        val condColor = if (isAbove) PulseColors.Green else PulseColors.Red
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        al.symbol,
                                        fontSize = 13.5.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace,
                                        color = PulseColors.TextPrimary
                                    )
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(6.dp))
                                            .background(condColor.copy(alpha = 0.14f))
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            al.condition.name,
                                            fontSize = 9.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = condColor
                                        )
                                    }
                                    Text(
                                        if (asset != null) Formatters.formatAssetPrice(asset, al.target) else al.target.toString(),
                                        fontSize = 12.5.sp,
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.SemiBold,
                                        color = PulseColors.Gold
                                    )
                                }
                                if (asset != null) {
                                    Text(
                                        "Current: ${Formatters.formatAssetPrice(asset)} (${Formatters.formatPct(asset.change)})",
                                        fontSize = 11.sp,
                                        fontFamily = FontFamily.Monospace,
                                        color = PulseColors.TextSecondary
                                    )
                                }
                            }
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .border(1.dp, PulseColors.Red.copy(alpha = 0.35f), RoundedCornerShape(8.dp))
                                    .background(PulseColors.RedDim)
                                    .clickable { vm.deleteAlert(al.id) }
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            ) {
                                Text(
                                    "Delete",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = PulseColors.Red
                                )
                            }
                        }
                        if (idx < vm.alerts.lastIndex) {
                            HorizontalDivider(color = Color(0x0AFFFFFF))
                        }
                    }
                }
            }
        }
    }
}
