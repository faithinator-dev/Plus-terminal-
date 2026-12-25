package com.pulseterminal.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.FilterAlt
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.MoreHoriz
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.ShowChart
import androidx.compose.material.icons.outlined.Star
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material.icons.outlined.TrendingUp
import androidx.compose.material.icons.outlined.Wallet
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.Asset
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.TerminalTab
import com.pulseterminal.app.ui.theme.PulseColors

@Composable
fun PulseCard(
    modifier: Modifier = Modifier,
    padding: Int = 14,
    content: @Composable ColumnScope.() -> Unit
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(PulseColors.Card.copy(alpha = 0.88f))
            .border(1.dp, PulseColors.Border, RoundedCornerShape(16.dp))
            .padding(padding.dp),
        content = content
    )
}

@Composable
fun <T> SegmentedPills(
    items: List<Pair<T, String>>,
    selected: T,
    onSelect: (T) -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(Color(0x0AFFFFFF))
            .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
            .padding(3.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        items.forEach { (value, label) ->
            val active = value == selected
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(7.dp))
                    .background(if (active) PulseColors.GoldDim else Color.Transparent)
                    .border(
                        width = if (active) 1.dp else 0.dp,
                        color = if (active) PulseColors.BorderGold else Color.Transparent,
                        shape = RoundedCornerShape(7.dp)
                    )
                    .clickable { onSelect(value) }
                    .padding(horizontal = 10.dp, vertical = 5.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = label,
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = if (active) PulseColors.Gold else PulseColors.TextSecondary,
                    maxLines = 1
                )
            }
        }
    }
}

@Composable
fun PulseTopBar(
    marketOpen: Boolean,
    notifCount: Int,
    onToggleMarket: () -> Unit,
    onOpenSearch: () -> Unit,
    onOpenNotifs: () -> Unit,
    onLogoClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(PulseColors.Sidebar)
            .border(1.dp, PulseColors.Border)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.clickable(onClick = onLogoClick)
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(PulseColors.Gold.copy(alpha = 0.24f), PulseColors.Green.copy(alpha = 0.14f))
                        )
                    )
                    .border(1.dp, PulseColors.Gold.copy(alpha = 0.45f), RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Outlined.ShowChart, contentDescription = null, tint = PulseColors.Gold, modifier = Modifier.size(18.dp))
            }
            Spacer(Modifier.width(10.dp))
            Column {
                Text(
                    "PULSE TERMINAL",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = 1.sp,
                    color = PulseColors.TextPrimary
                )
                Text(
                    "Markets. Intelligence. Speed.",
                    fontSize = 9.5.sp,
                    color = PulseColors.Gold,
                    fontWeight = FontWeight.Medium
                )
            }
        }

        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(if (marketOpen) PulseColors.GreenDim else PulseColors.RedDim)
                    .border(
                        1.dp,
                        if (marketOpen) PulseColors.Green.copy(alpha = 0.35f) else PulseColors.Red.copy(alpha = 0.35f),
                        CircleShape
                    )
                    .clickable(onClick = onToggleMarket)
                    .padding(horizontal = 8.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    Modifier
                        .size(6.dp)
                        .background(if (marketOpen) PulseColors.Green else PulseColors.Red, CircleShape)
                )
                Spacer(Modifier.width(5.dp))
                Text(
                    if (marketOpen) "LIVE" else "CLOSED",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (marketOpen) PulseColors.Green else PulseColors.Red
                )
            }

            IconButton(onClick = onOpenSearch, modifier = Modifier.size(34.dp)) {
                Icon(Icons.Outlined.Search, contentDescription = "Search", tint = PulseColors.TextPrimary, modifier = Modifier.size(20.dp))
            }

            Box {
                IconButton(onClick = onOpenNotifs, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Outlined.Notifications, contentDescription = "Alerts", tint = PulseColors.Gold, modifier = Modifier.size(20.dp))
                }
                if (notifCount > 0) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .size(15.dp)
                            .background(PulseColors.Red, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(notifCount.toString(), fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
            }
        }
    }
}

@Composable
fun TickerTape(
    assets: List<Asset>,
    onSelect: (String) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(34.dp)
            .background(Color(0xD904070F))
            .horizontalScroll(rememberScrollState()),
        verticalAlignment = Alignment.CenterVertically
    ) {
        assets.forEach { a ->
            val isPos = a.change >= 0
            Row(
                modifier = Modifier
                    .clickable { onSelect(a.symbol) }
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(a.symbol, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                Text(Formatters.formatAssetPrice(a), fontSize = 11.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextSecondary)
                Text(
                    Formatters.formatPct(a.change),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    fontFamily = FontFamily.Monospace,
                    color = if (isPos) PulseColors.Green else PulseColors.Red
                )
            }
            Box(Modifier.width(1.dp).height(16.dp).background(Color(0x14FFFFFF)))
        }
    }
}

@Composable
fun AssetListRow(
    asset: Asset,
    starred: Boolean,
    showSparkline: Boolean = false,
    onClick: () -> Unit,
    onToggleStar: () -> Unit
) {
    val isPos = asset.change >= 0
    val flashBg = when (asset.flashDir) {
        1 -> PulseColors.Green.copy(alpha = 0.08f)
        -1 -> PulseColors.Red.copy(alpha = 0.08f)
        else -> Color.Transparent
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(flashBg)
            .clickable(onClick = onClick)
            .padding(vertical = 9.dp, horizontal = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1.3f)) {
            Text(asset.symbol, fontSize = 13.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
            Text(
                "${asset.name} · ${asset.market}",
                fontSize = 11.sp,
                color = PulseColors.TextSecondary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        if (showSparkline) {
            Sparkline(
                history = asset.history,
                isPos = isPos,
                modifier = Modifier
                    .width(54.dp)
                    .height(22.dp)
                    .padding(horizontal = 4.dp)
            )
        }
        Column(horizontalAlignment = Alignment.End, modifier = Modifier.weight(1f)) {
            Text(
                Formatters.formatAssetPrice(asset),
                fontSize = 12.5.sp,
                fontWeight = FontWeight.SemiBold,
                fontFamily = FontFamily.Monospace,
                color = PulseColors.TextPrimary
            )
            Text(
                Formatters.formatPct(asset.change),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                fontFamily = FontFamily.Monospace,
                color = if (isPos) PulseColors.Green else PulseColors.Red
            )
        }
        IconButton(onClick = onToggleStar, modifier = Modifier.size(32.dp)) {
            Icon(
                imageVector = if (starred) Icons.Outlined.Star else Icons.Outlined.StarOutline,
                contentDescription = "Watchlist",
                tint = if (starred) PulseColors.Gold else PulseColors.TextMuted,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

private data class NavDest(val tab: TerminalTab, val icon: ImageVector, val label: String)

@Composable
fun PulseBottomNav(
    current: TerminalTab,
    onNavigate: (TerminalTab) -> Unit,
    onOpenMore: () -> Unit
) {
    val destinations = listOf(
        NavDest(TerminalTab.DASHBOARD, Icons.Outlined.GridView, "Home"),
        NavDest(TerminalTab.MARKETS, Icons.Outlined.TrendingUp, "Markets"),
        NavDest(TerminalTab.SCREENER, Icons.Outlined.FilterAlt, "Screen"),
        NavDest(TerminalTab.PORTFOLIO, Icons.Outlined.Wallet, "Portfolio"),
        NavDest(TerminalTab.AI, Icons.Outlined.AutoAwesome, "AI")
    )
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(62.dp)
            .background(PulseColors.Sidebar)
            .border(1.dp, PulseColors.Border)
            .padding(horizontal = 4.dp),
        horizontalArrangement = Arrangement.SpaceAround,
        verticalAlignment = Alignment.CenterVertically
    ) {
        destinations.forEach { d ->
            val active = current == d.tab
            Column(
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .clickable { onNavigate(d.tab) }
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(
                    d.icon,
                    contentDescription = d.label,
                    tint = if (active) PulseColors.Gold else PulseColors.TextMuted,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    d.label,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = if (active) PulseColors.Gold else PulseColors.TextMuted
                )
            }
        }
        val moreActive = current == TerminalTab.WATCHLIST || current == TerminalTab.NEWS || current == TerminalTab.SETTINGS
        Column(
            modifier = Modifier
                .clip(RoundedCornerShape(10.dp))
                .clickable(onClick = onOpenMore)
                .padding(horizontal = 8.dp, vertical = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(
                Icons.Outlined.MoreHoriz,
                contentDescription = "More",
                tint = if (moreActive) PulseColors.Gold else PulseColors.TextMuted,
                modifier = Modifier.size(20.dp)
            )
            Text(
                "More",
                fontSize = 10.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (moreActive) PulseColors.Gold else PulseColors.TextMuted
            )
        }
    }
}
