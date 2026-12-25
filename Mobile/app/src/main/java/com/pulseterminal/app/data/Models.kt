package com.pulseterminal.app.data

enum class TerminalTab(val label: String) {
    DASHBOARD("Home"),
    MARKETS("Markets"),
    SCREENER("Screen"),
    PORTFOLIO("Portfolio"),
    WATCHLIST("Watch"),
    NEWS("News"),
    AI("AI"),
    SETTINGS("Settings")
}

enum class Timeframe(val label: String, val bars: Int) {
    D1("1D", 34),
    W1("1W", 48),
    M1("1M", 60),
    Y1("1Y", 70)
}

enum class ChartType(val label: String) {
    CANDLE("Candle"),
    LINE("Line"),
    AREA("Area")
}

enum class MoversTab(val label: String) {
    GAINERS("Gainers"),
    LOSERS("Losers"),
    ACTIVE("Active")
}

enum class CurrencyMode { USD, NGN }

enum class TradeSide { BUY, SELL }

enum class AlertCondition { ABOVE, BELOW }

data class OhlcBar(
    val o: Double,
    val h: Double,
    val l: Double,
    val c: Double,
    val v: Long
)

data class Asset(
    val symbol: String,
    val name: String,
    val market: String,
    val sector: String,
    val currency: CurrencyMode,
    val price: Double,
    val openPrice: Double,
    val change: Double,
    val volume: Long,
    val marketCap: Double,
    val pe: Double,
    val eps: Double,
    val divYield: Double,
    val beta: Double,
    val high52: Double,
    val low52: Double,
    val history: List<OhlcBar>,
    val flashDir: Int = 0 // 1 up, -1 down, 0 none
)

data class MarketIndex(
    val id: String,
    val name: String,
    val tag: String,
    val price: Double,
    val change: Double,
    val history: List<OhlcBar>,
    val linkSym: String,
    val isCurrency: Boolean
)

data class Holding(
    val symbol: String,
    val qty: Double,
    val avgCostUSD: Double
)

data class PortfolioState(
    val cashUSD: Double,
    val holdings: List<Holding>,
    val initialEquityUSD: Double,
    val milestoneReached: Boolean = false
)

data class PriceAlert(
    val id: Long,
    val symbol: String,
    val condition: AlertCondition,
    val target: Double
)

data class TerminalNotification(
    val id: String,
    val title: String,
    val body: String,
    val time: String
)

data class NewsArticle(
    val id: Int,
    val cat: String,
    val time: String,
    val sentiment: String,
    val ticker: String,
    val title: String,
    val summary: String,
    val body: String
)

data class AiChatMessage(
    val id: String,
    val isUser: Boolean,
    val text: String = "",
    val kind: String = "text", // welcome, portfolio, asset, typing, text
    val assetSymbol: String? = null
)

data class HeatPick(val sym: String, val weight: Float)
