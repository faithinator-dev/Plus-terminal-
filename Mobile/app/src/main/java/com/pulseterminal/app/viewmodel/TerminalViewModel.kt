package com.pulseterminal.app.viewmodel

import android.app.Application
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.pulseterminal.app.data.AiChatMessage
import com.pulseterminal.app.data.AlertCondition
import com.pulseterminal.app.data.Asset
import com.pulseterminal.app.data.ChartType
import com.pulseterminal.app.data.CurrencyMode
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.Holding
import com.pulseterminal.app.data.MarketData
import com.pulseterminal.app.data.MarketIndex
import com.pulseterminal.app.data.MoversTab
import com.pulseterminal.app.data.NewsArticle
import com.pulseterminal.app.data.OhlcBar
import com.pulseterminal.app.data.PortfolioState
import com.pulseterminal.app.data.PriceAlert
import com.pulseterminal.app.data.TerminalNotification
import com.pulseterminal.app.data.TerminalTab
import com.pulseterminal.app.data.Timeframe
import com.pulseterminal.app.data.TradeSide
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

class TerminalViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = application.getSharedPreferences("pulse_terminal_prefs", Context.MODE_PRIVATE)
    private val gson = Gson()

    var currentTab by mutableStateOf(TerminalTab.DASHBOARD)
        private set

    var indices by mutableStateOf(MarketData.createInitialIndices())
        private set

    var assets by mutableStateOf(MarketData.createInitialAssets())
        private set

    var selectedSymbol by mutableStateOf("NVDA")
        private set

    var timeframe by mutableStateOf(Timeframe.D1)
    var chartType by mutableStateOf(ChartType.CANDLE)
    var showMA by mutableStateOf(true)
    var moversTab by mutableStateOf(MoversTab.GAINERS)

    var marketOpen by mutableStateOf(true)
        private set

    var tickSpeedMs by mutableLongStateOf(prefs.getLong("tick_speed", 1500L))
        private set

    var currency by mutableStateOf(loadCurrency())
        private set

    var watchlist by mutableStateOf(loadWatchlist())
        private set

    var alerts by mutableStateOf(loadAlerts())
        private set

    var portfolio by mutableStateOf(loadPortfolio())
        private set

    var notifications by mutableStateOf(MarketData.INITIAL_NOTIFICATIONS)
        private set

    var detailSymbol by mutableStateOf<String?>(null)
    var tradeModalSymbol by mutableStateOf<String?>(null)
    var alertModalSymbol by mutableStateOf<String?>(null)
    var readingArticle by mutableStateOf<NewsArticle?>(null)
    var notifSheetOpen by mutableStateOf(false)
    var searchSheetOpen by mutableStateOf(false)
    var milestoneMessage by mutableStateOf<String?>(null)
    var toastMessage by mutableStateOf<String?>(null)
        private set

    var tickVersion by mutableIntStateOf(0)
        private set

    var aiMessages by mutableStateOf(
        listOf(AiChatMessage(id = "welcome", isUser = false, kind = "welcome"))
    )
        private set

    private var tickJob: Job? = null
    private var toastJob: Job? = null

    init {
        restartTickLoop()
    }

    fun assetMap(): Map<String, Asset> = assets.associateBy { it.symbol }

    fun findAsset(symbol: String): Asset? = assets.firstOrNull { it.symbol == symbol }

    fun navigateTo(tab: TerminalTab) {
        currentTab = tab
    }

    fun selectChartStock(symbol: String) {
        if (findAsset(symbol) != null) {
            selectedSymbol = symbol
            currentTab = TerminalTab.DASHBOARD
        }
    }

    fun toggleMarketSession() {
        marketOpen = !marketOpen
        showToast(if (marketOpen) "Live simulated feed resumed" else "Feed paused (Markets Closed)")
    }

    fun setTickSpeed(ms: Long) {
        tickSpeedMs = ms
        prefs.edit().putLong("tick_speed", ms).apply()
        restartTickLoop()
        showToast(if (ms > 0) "Tick interval set to ${ms / 1000.0}s" else "Live feed paused")
    }

    fun toggleCurrency() {
        currency = if (currency == CurrencyMode.USD) CurrencyMode.NGN else CurrencyMode.USD
        prefs.edit().putString("currency", currency.name).apply()
        showToast("Portfolio valuation switched to ${currency.name}")
    }

    fun toggleWatchlist(symbol: String) {
        watchlist = if (watchlist.contains(symbol)) {
            showToast("Removed $symbol from Watchlist")
            watchlist - symbol
        } else {
            showToast("Pinned $symbol to Watchlist")
            watchlist + symbol
        }
        prefs.edit().putString("watchlist", gson.toJson(watchlist)).apply()
    }

    fun addAlert(symbol: String, condition: AlertCondition, target: Double) {
        if (target <= 0.0) return
        val next = alerts + PriceAlert(System.currentTimeMillis(), symbol, condition, target)
        alerts = next
        saveAlerts(next)
        showToast("Alert armed for $symbol ${condition.name.lowercase()} $target")
    }

    fun deleteAlert(id: Long) {
        val next = alerts.filterNot { it.id == id }
        alerts = next
        saveAlerts(next)
    }

    fun clearNotifications() {
        notifications = emptyList()
    }

    fun executeTrade(symbol: String, side: TradeSide, qty: Double): String? {
        if (qty <= 0.0) return "Enter a positive quantity."
        val asset = findAsset(symbol) ?: return "Instrument not found."
        val unitUSD = Formatters.toUSD(asset, asset.price)
        val totalUSD = unitUSD * qty

        if (side == TradeSide.BUY) {
            if (totalUSD > portfolio.cashUSD) {
                return "Insufficient cash. Need ${Formatters.formatPortfolioMoney(totalUSD, currency)}."
            }
            val existing = portfolio.holdings.firstOrNull { it.symbol == symbol }
            val newHoldings = if (existing != null) {
                val newQty = existing.qty + qty
                val newAvg = ((existing.avgCostUSD * existing.qty) + totalUSD) / newQty
                portfolio.holdings.map {
                    if (it.symbol == symbol) it.copy(qty = Formatters.round2(newQty), avgCostUSD = newAvg) else it
                }
            } else {
                portfolio.holdings + Holding(symbol, qty, unitUSD)
            }
            portfolio = portfolio.copy(cashUSD = portfolio.cashUSD - totalUSD, holdings = newHoldings)
        } else {
            val existing = portfolio.holdings.firstOrNull { it.symbol == symbol }
            if (existing == null || existing.qty < qty) {
                return "You do not hold $qty $symbol."
            }
            val remaining = existing.qty - qty
            val newHoldings = if (remaining <= 0.0001) {
                portfolio.holdings.filterNot { it.symbol == symbol }
            } else {
                portfolio.holdings.map {
                    if (it.symbol == symbol) it.copy(qty = Formatters.round2(remaining)) else it
                }
            }
            portfolio = portfolio.copy(cashUSD = portfolio.cashUSD + totalUSD, holdings = newHoldings)
        }
        savePortfolio(portfolio)
        showToast("${side.name} $qty $symbol filled")
        return null
    }

    fun sendAiPrompt(raw: String) {
        val text = raw.trim()
        if (text.isEmpty()) return
        val userMsg = AiChatMessage(id = "u-${System.currentTimeMillis()}", isUser = true, text = text)
        val botId = "b-${System.currentTimeMillis() + 1}"
        aiMessages = aiMessages + userMsg + AiChatMessage(id = botId, isUser = false, kind = "typing")

        viewModelScope.launch {
            delay(550)
            val upper = text.uppercase()
            val response = if (upper.contains("PORTFOLIO")) {
                AiChatMessage(id = botId, isUser = false, kind = "portfolio")
            } else {
                val matched = assets.firstOrNull { upper.contains(it.symbol) }
                    ?: assets.firstOrNull { upper.contains(it.name.uppercase().substringBefore(" ")) }
                    ?: findAsset(selectedSymbol)
                    ?: assets.first()
                AiChatMessage(id = botId, isUser = false, kind = "asset", assetSymbol = matched.symbol)
            }
            aiMessages = aiMessages.map { if (it.id == botId) response else it }
        }
    }

    fun askAiAbout(symbol: String) {
        currentTab = TerminalTab.AI
        sendAiPrompt("Analyse $symbol")
    }

    fun resetTerminalData() {
        prefs.edit().clear().apply()
        watchlist = MarketData.DEFAULT_WATCHLIST
        alerts = MarketData.DEFAULT_ALERTS
        portfolio = MarketData.DEFAULT_PORTFOLIO
        currency = CurrencyMode.USD
        tickSpeedMs = 1500L
        notifications = MarketData.INITIAL_NOTIFICATIONS
        restartTickLoop()
        showToast("Terminal data reset to defaults")
    }

    fun showToast(message: String) {
        toastMessage = message
        toastJob?.cancel()
        toastJob = viewModelScope.launch {
            delay(3200)
            toastMessage = null
        }
    }

    private fun restartTickLoop() {
        tickJob?.cancel()
        if (tickSpeedMs <= 0L) return
        tickJob = viewModelScope.launch {
            while (true) {
                delay(tickSpeedMs)
                if (marketOpen) runMarketTick()
            }
        }
    }

    private fun runMarketTick() {
        indices = indices.map { idx ->
            val step = (Random.nextDouble() - 0.492) * 0.0024 * idx.price
            val nextPrice = max(1.0, idx.price + step)
            val nextChange = idx.change + (step / nextPrice) * 100.0
            val last = idx.history.last()
            val hist = (idx.history.takeLast(34)) + OhlcBar(
                o = last.c,
                h = max(last.c, nextPrice),
                l = min(last.c, nextPrice),
                c = nextPrice,
                v = 500_000L
            )
            idx.copy(price = nextPrice, change = nextChange, history = hist)
        }

        val updated = assets.map { a ->
            val vol = if (a.market == "Crypto") 0.0045 else 0.0022
            val deltaPct = (Random.nextDouble() - 0.494) * vol
            val nextPrice = max(0.01, a.price * (1.0 + deltaPct))
            val nextChange = ((nextPrice - a.openPrice) / a.openPrice) * 100.0
            val flash = when {
                nextPrice > a.price -> 1
                nextPrice < a.price -> -1
                else -> 0
            }
            val last = a.history.last()
            val newBar = last.copy(
                c = nextPrice,
                h = max(last.h, nextPrice),
                l = min(last.l, nextPrice),
                v = last.v + (Random.nextDouble() * 3500.0).toLong()
            )
            a.copy(
                price = nextPrice,
                change = nextChange,
                volume = a.volume + (Random.nextDouble() * 12000.0).toLong(),
                flashDir = flash,
                history = a.history.dropLast(1) + newBar
            )
        }
        assets = updated

        val map = updated.associateBy { it.symbol }

        // Check alerts
        if (alerts.isNotEmpty()) {
            val remaining = mutableListOf<PriceAlert>()
            val newNotifs = mutableListOf<TerminalNotification>()
            alerts.forEach { al ->
                val a = map[al.symbol]
                if (a == null) {
                    remaining.add(al)
                } else {
                    val hit = (al.condition == AlertCondition.ABOVE && a.price >= al.target) ||
                        (al.condition == AlertCondition.BELOW && a.price <= al.target)
                    if (hit) {
                        val verb = if (al.condition == AlertCondition.ABOVE) "crossed above" else "dropped below"
                        val msg = "${a.symbol} $verb ${Formatters.formatAssetPrice(a, al.target)}"
                        newNotifs.add(
                            TerminalNotification("al-${System.currentTimeMillis()}-${al.id}", "Alert: ${a.symbol}", msg, "Just now")
                        )
                        showToast(msg)
                    } else {
                        remaining.add(al)
                    }
                }
            }
            if (newNotifs.isNotEmpty()) {
                alerts = remaining
                saveAlerts(remaining)
                notifications = newNotifs + notifications
            }
        }

        // Profit milestone check
        if (!portfolio.milestoneReached) {
            val investedUSD = portfolio.holdings.sumOf { h ->
                val a = map[h.symbol]
                if (a != null) Formatters.toUSD(a, a.price) * h.qty else 0.0
            }
            val pnlUSD = portfolio.cashUSD + investedUSD - portfolio.initialEquityUSD
            if (pnlUSD >= 650.0) {
                portfolio = portfolio.copy(milestoneReached = true)
                savePortfolio(portfolio)
                milestoneMessage = "Unrealized gains surpassed ${Formatters.formatPortfolioMoney(pnlUSD, currency)}!"
            }
        }

        tickVersion++
    }

    private fun loadCurrency(): CurrencyMode {
        val raw = prefs.getString("currency", "USD") ?: "USD"
        return runCatching { CurrencyMode.valueOf(raw) }.getOrDefault(CurrencyMode.USD)
    }

    private fun loadWatchlist(): List<String> {
        val raw = prefs.getString("watchlist", null) ?: return MarketData.DEFAULT_WATCHLIST
        return runCatching {
            val type = object : TypeToken<List<String>>() {}.type
            gson.fromJson<List<String>>(raw, type)
        }.getOrDefault(MarketData.DEFAULT_WATCHLIST)
    }

    private fun loadAlerts(): List<PriceAlert> {
        val raw = prefs.getString("alerts", null) ?: return MarketData.DEFAULT_ALERTS
        return runCatching {
            val type = object : TypeToken<List<PriceAlert>>() {}.type
            gson.fromJson<List<PriceAlert>>(raw, type)
        }.getOrDefault(MarketData.DEFAULT_ALERTS)
    }

    private fun loadPortfolio(): PortfolioState {
        val raw = prefs.getString("portfolio", null) ?: return MarketData.DEFAULT_PORTFOLIO
        return runCatching {
            gson.fromJson(raw, PortfolioState::class.java)
        }.getOrDefault(MarketData.DEFAULT_PORTFOLIO)
    }

    private fun saveAlerts(list: List<PriceAlert>) {
        prefs.edit().putString("alerts", gson.toJson(list)).apply()
    }

    private fun savePortfolio(p: PortfolioState) {
        prefs.edit().putString("portfolio", gson.toJson(p)).apply()
    }
}
