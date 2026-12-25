package com.pulseterminal.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.pulseterminal.app.data.MarketData
import com.pulseterminal.app.data.TerminalTab
import com.pulseterminal.app.ui.components.MilestoneDialog
import com.pulseterminal.app.ui.components.MoreMenuDialog
import com.pulseterminal.app.ui.components.NewsReaderDialog
import com.pulseterminal.app.ui.components.NotificationsDialog
import com.pulseterminal.app.ui.components.PriceAlertDialog
import com.pulseterminal.app.ui.components.PulseBottomNav
import com.pulseterminal.app.ui.components.PulseTopBar
import com.pulseterminal.app.ui.components.SearchDialog
import com.pulseterminal.app.ui.components.StockDetailSheet
import com.pulseterminal.app.ui.components.TickerTape
import com.pulseterminal.app.ui.components.TradeDialog
import com.pulseterminal.app.ui.screens.AiAnalystScreen
import com.pulseterminal.app.ui.screens.DashboardScreen
import com.pulseterminal.app.ui.screens.MarketsScreen
import com.pulseterminal.app.ui.screens.NewsScreen
import com.pulseterminal.app.ui.screens.PortfolioScreen
import com.pulseterminal.app.ui.screens.ScreenerScreen
import com.pulseterminal.app.ui.screens.SettingsScreen
import com.pulseterminal.app.ui.screens.WatchlistScreen
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.ui.theme.PulseTerminalTheme
import com.pulseterminal.app.viewmodel.TerminalViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            PulseTerminalTheme {
                PulseTerminalApp()
            }
        }
    }
}

@Composable
fun PulseTerminalApp(vm: TerminalViewModel = viewModel()) {
    var moreMenuOpen by remember { mutableStateOf(false) }

    val tickerAssets = remember(vm.tickVersion, vm.assets) {
        val map = vm.assetMap()
        MarketData.TICKER_SYMBOLS.mapNotNull { map[it] }
    }

    Scaffold(
        containerColor = PulseColors.Void,
        topBar = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(PulseColors.Sidebar)
                    .statusBarsPadding()
            ) {
                PulseTopBar(
                    marketOpen = vm.marketOpen,
                    notifCount = vm.notifications.size,
                    onToggleMarket = { vm.toggleMarketSession() },
                    onOpenSearch = { vm.searchSheetOpen = true },
                    onOpenNotifs = { vm.notifSheetOpen = true },
                    onLogoClick = { vm.navigateTo(TerminalTab.DASHBOARD) }
                )
                TickerTape(
                    assets = tickerAssets,
                    onSelect = { vm.selectChartStock(it) }
                )
                HorizontalDivider(color = PulseColors.Border)
            }
        },
        bottomBar = {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(PulseColors.Sidebar)
                    .navigationBarsPadding()
            ) {
                PulseBottomNav(
                    current = vm.currentTab,
                    onNavigate = { vm.navigateTo(it) },
                    onOpenMore = { moreMenuOpen = true }
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(PulseColors.Void)
                .padding(innerPadding)
        ) {
            when (vm.currentTab) {
                TerminalTab.DASHBOARD -> DashboardScreen(vm)
                TerminalTab.MARKETS -> MarketsScreen(vm)
                TerminalTab.SCREENER -> ScreenerScreen(vm)
                TerminalTab.PORTFOLIO -> PortfolioScreen(vm)
                TerminalTab.WATCHLIST -> WatchlistScreen(vm)
                TerminalTab.NEWS -> NewsScreen(vm)
                TerminalTab.AI -> AiAnalystScreen(vm)
                TerminalTab.SETTINGS -> SettingsScreen(vm)
            }

            AnimatedVisibility(
                visible = vm.toastMessage != null,
                enter = fadeIn(),
                exit = fadeOut(),
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(horizontal = 16.dp, vertical = 12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(PulseColors.CardElevated)
                        .border(1.dp, PulseColors.BorderGold, RoundedCornerShape(12.dp))
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                ) {
                    Text(
                        vm.toastMessage ?: "",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = PulseColors.Gold
                    )
                }
            }
        }
    }

    // Modal sheets & dialogs
    StockDetailSheet(vm)
    TradeDialog(vm)
    PriceAlertDialog(vm)
    NewsReaderDialog(vm)
    SearchDialog(vm)
    NotificationsDialog(vm)
    MilestoneDialog(vm)
    if (moreMenuOpen) {
        MoreMenuDialog(vm = vm, onDismiss = { moreMenuOpen = false })
    }
}
