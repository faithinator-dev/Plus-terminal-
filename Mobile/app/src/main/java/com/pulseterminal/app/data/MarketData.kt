package com.pulseterminal.app.data

import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToLong
import kotlin.random.Random

object MarketData {
    const val FX_RATE = 1550.0 // 1 USD = 1,550 NGN

    fun generateHistory(basePrice: Double, points: Int = 60, vol: Double = 0.015): List<OhlcBar> {
        val list = mutableListOf<OhlcBar>()
        var cur = basePrice * (1.0 - (Random.nextDouble() - 0.45) * 0.08)
        repeat(points) {
            val open = cur
            val drift = (Random.nextDouble() - 0.485) * vol * cur
            val close = max(0.01, open + drift)
            val high = max(open, close) * (1.0 + Random.nextDouble() * vol * 0.6)
            val low = min(open, close) * (1.0 - Random.nextDouble() * vol * 0.6)
            val volume = (100_000 + Random.nextDouble() * 950_000).roundToLong()
            list.add(OhlcBar(open, high, low, close, volume))
            cur = close
        }
        return list
    }

    private data class Seed(
        val symbol: String,
        val name: String,
        val market: String,
        val sector: String,
        val price: Double,
        val capB: Double
    )

    private val SEED_ASSETS = listOf(
        // US Technology & Mega Caps (35)
        Seed("AAPL", "Apple Inc.", "US", "Technology", 234.50, 3580.0),
        Seed("NVDA", "NVIDIA Corp.", "US", "Technology", 142.85, 3490.0),
        Seed("MSFT", "Microsoft Corp.", "US", "Technology", 438.20, 3260.0),
        Seed("AMZN", "Amazon.com Inc.", "US", "Consumer", 214.60, 2240.0),
        Seed("META", "Meta Platforms", "US", "Technology", 608.40, 1540.0),
        Seed("GOOGL", "Alphabet Inc.", "US", "Technology", 192.30, 2360.0),
        Seed("TSLA", "Tesla Inc.", "US", "Consumer", 346.90, 1110.0),
        Seed("AVGO", "Broadcom Inc.", "US", "Technology", 181.40, 845.0),
        Seed("ORCL", "Oracle Corp.", "US", "Technology", 176.25, 485.0),
        Seed("AMD", "Advanced Micro Devices", "US", "Technology", 138.70, 225.0),
        Seed("CRM", "Salesforce Inc.", "US", "Technology", 334.10, 322.0),
        Seed("ADBE", "Adobe Inc.", "US", "Technology", 498.50, 220.0),
        Seed("NFLX", "Netflix Inc.", "US", "Technology", 882.40, 378.0),
        Seed("INTC", "Intel Corp.", "US", "Technology", 24.85, 106.0),
        Seed("QCOM", "Qualcomm Inc.", "US", "Technology", 168.90, 188.0),
        Seed("CSCO", "Cisco Systems", "US", "Technology", 58.40, 232.0),
        Seed("TXN", "Texas Instruments", "US", "Technology", 196.30, 179.0),
        Seed("IBM", "IBM Corp.", "US", "Technology", 222.15, 204.0),
        Seed("NOW", "ServiceNow Inc.", "US", "Technology", 995.20, 205.0),
        Seed("SNOW", "Snowflake Inc.", "US", "Technology", 164.80, 55.0),
        Seed("PLTR", "Palantir Tech", "US", "Technology", 68.40, 154.0),
        Seed("UBER", "Uber Technologies", "US", "Technology", 71.25, 149.0),
        Seed("SHOP", "Shopify Inc.", "US", "Technology", 108.90, 140.0),
        Seed("SQ", "Block Inc.", "US", "Technology", 89.30, 55.0),
        Seed("PANW", "Palo Alto Networks", "US", "Technology", 382.10, 124.0),
        Seed("CRWD", "CrowdStrike Holdings", "US", "Technology", 344.50, 84.0),
        Seed("MU", "Micron Technology", "US", "Technology", 104.20, 115.0),
        Seed("AMAT", "Applied Materials", "US", "Technology", 182.60, 151.0),
        Seed("LRCX", "Lam Research", "US", "Technology", 78.40, 101.0),
        Seed("KLAC", "KLA Corp.", "US", "Technology", 689.20, 92.0),
        Seed("ARM", "Arm Holdings", "US", "Technology", 146.50, 153.0),
        Seed("SMCI", "Super Micro Computer", "US", "Technology", 38.90, 23.0),
        Seed("DELL", "Dell Technologies", "US", "Technology", 128.40, 90.0),
        Seed("MRVL", "Marvell Technology", "US", "Technology", 112.60, 97.0),
        Seed("ASML", "ASML Holding", "US", "Technology", 712.80, 284.0),

        // US Banking & Finance (18)
        Seed("JPM", "JPMorgan Chase", "US", "Banking", 244.80, 692.0),
        Seed("BAC", "Bank of America", "US", "Banking", 46.15, 356.0),
        Seed("WFC", "Wells Fargo & Co.", "US", "Banking", 71.90, 241.0),
        Seed("GS", "Goldman Sachs", "US", "Banking", 584.30, 185.0),
        Seed("MS", "Morgan Stanley", "US", "Banking", 129.40, 208.0),
        Seed("C", "Citigroup Inc.", "US", "Banking", 69.80, 132.0),
        Seed("BLK", "BlackRock Inc.", "US", "Banking", 1025.40, 152.0),
        Seed("SCHW", "Charles Schwab", "US", "Banking", 79.40, 145.0),
        Seed("V", "Visa Inc.", "US", "Banking", 312.60, 618.0),
        Seed("MA", "Mastercard Inc.", "US", "Banking", 528.40, 486.0),
        Seed("AXP", "American Express", "US", "Banking", 296.10, 209.0),
        Seed("PYPL", "PayPal Holdings", "US", "Banking", 86.70, 88.0),
        Seed("COF", "Capital One Fin.", "US", "Banking", 182.30, 69.0),
        Seed("USB", "U.S. Bancorp", "US", "Banking", 50.40, 78.0),
        Seed("PNC", "PNC Financial", "US", "Banking", 198.50, 79.0),
        Seed("TFC", "Truist Financial", "US", "Banking", 45.20, 60.0),
        Seed("BRK.B", "Berkshire Hathaway", "US", "Banking", 468.90, 1010.0),
        Seed("COIN", "Coinbase Global", "US", "Banking", 292.40, 73.0),

        // US Oil & Gas, Consumer, Healthcare, Telecom (30)
        Seed("XOM", "Exxon Mobil", "US", "Oil & Gas", 118.40, 524.0),
        Seed("CVX", "Chevron Corp.", "US", "Oil & Gas", 156.80, 284.0),
        Seed("COP", "ConocoPhillips", "US", "Oil & Gas", 108.20, 126.0),
        Seed("SLB", "SLB (Schlumberger)", "US", "Oil & Gas", 44.10, 63.0),
        Seed("OXY", "Occidental Petro.", "US", "Oil & Gas", 51.80, 48.0),
        Seed("EOG", "EOG Resources", "US", "Oil & Gas", 129.40, 74.0),
        Seed("MPC", "Marathon Petroleum", "US", "Oil & Gas", 152.30, 50.0),
        Seed("PSX", "Phillips 66", "US", "Oil & Gas", 128.90, 54.0),
        Seed("WMT", "Walmart Inc.", "US", "Consumer", 92.40, 742.0),
        Seed("COST", "Costco Wholesale", "US", "Consumer", 948.60, 420.0),
        Seed("HD", "Home Depot", "US", "Consumer", 412.30, 408.0),
        Seed("MCD", "McDonald's Corp.", "US", "Consumer", 294.50, 211.0),
        Seed("NKE", "Nike Inc.", "US", "Consumer", 78.20, 117.0),
        Seed("SBUX", "Starbucks Corp.", "US", "Consumer", 98.40, 111.0),
        Seed("KO", "Coca-Cola Co.", "US", "Consumer", 64.10, 276.0),
        Seed("PEP", "PepsiCo Inc.", "US", "Consumer", 161.80, 222.0),
        Seed("PG", "Procter & Gamble", "US", "Consumer", 172.40, 406.0),
        Seed("DIS", "Walt Disney Co.", "US", "Consumer", 114.20, 207.0),
        Seed("TGT", "Target Corp.", "US", "Consumer", 132.80, 61.0),
        Seed("LOW", "Lowe's Companies", "US", "Consumer", 264.50, 151.0),
        Seed("LLY", "Eli Lilly & Co.", "US", "Healthcare", 812.40, 770.0),
        Seed("UNH", "UnitedHealth Group", "US", "Healthcare", 584.20, 538.0),
        Seed("JNJ", "Johnson & Johnson", "US", "Healthcare", 154.60, 372.0),
        Seed("PFE", "Pfizer Inc.", "US", "Healthcare", 26.40, 149.0),
        Seed("MRK", "Merck & Co.", "US", "Healthcare", 102.30, 259.0),
        Seed("ABBV", "AbbVie Inc.", "US", "Healthcare", 184.50, 326.0),
        Seed("TMO", "Thermo Fisher", "US", "Healthcare", 538.90, 206.0),
        Seed("T", "AT&T Inc.", "US", "Telecom", 22.85, 163.0),
        Seed("VZ", "Verizon Comm.", "US", "Telecom", 42.60, 179.0),
        Seed("TMUS", "T-Mobile US", "US", "Telecom", 234.10, 271.0),

        // Nigerian Exchange (NGX) Stocks (22) - Prices in NGN
        Seed("DANGCEM", "Dangote Cement Plc", "Nigeria", "Consumer", 478.80, 815.0),
        Seed("MTNN", "MTN Nigeria Comm.", "Nigeria", "Telecom", 214.50, 450.0),
        Seed("GTCO", "Guaranty Trust HoldCo", "Nigeria", "Banking", 56.40, 166.0),
        Seed("ZENITHBANK", "Zenith Bank Plc", "Nigeria", "Banking", 46.80, 147.0),
        Seed("AIRTELAFRI", "Airtel Africa Plc", "Nigeria", "Telecom", 2156.90, 810.0),
        Seed("BUACEMENT", "BUA Cement Plc", "Nigeria", "Consumer", 98.20, 332.0),
        Seed("SEPLAT", "Seplat Energy Plc", "Nigeria", "Oil & Gas", 5700.00, 335.0),
        Seed("ACCESSCORP", "Access Holdings Plc", "Nigeria", "Banking", 24.95, 89.0),
        Seed("UBA", "United Bank for Africa", "Nigeria", "Banking", 34.60, 118.0),
        Seed("FBNH", "FBN Holdings Plc", "Nigeria", "Banking", 28.40, 102.0),
        Seed("FIDELITYBK", "Fidelity Bank Plc", "Nigeria", "Banking", 16.85, 54.0),
        Seed("FCMB", "FCMB Group Plc", "Nigeria", "Banking", 9.60, 38.0),
        Seed("STANBIC", "Stanbic IBTC Holdings", "Nigeria", "Banking", 59.50, 77.0),
        Seed("GEREGU", "Geregu Power Plc", "Nigeria", "Oil & Gas", 1150.00, 287.0),
        Seed("ARADEL", "Aradel Holdings Plc", "Nigeria", "Oil & Gas", 598.00, 259.0),
        Seed("OANDO", "Oando Plc", "Nigeria", "Oil & Gas", 68.50, 85.0),
        Seed("TOTAL", "TotalEnergies Mktg NG", "Nigeria", "Oil & Gas", 673.90, 23.0),
        Seed("NESTLE", "Nestle Nigeria Plc", "Nigeria", "Consumer", 885.00, 70.0),
        Seed("NB", "Nigerian Breweries", "Nigeria", "Consumer", 31.40, 32.0),
        Seed("GUINNESS", "Guinness Nigeria Plc", "Nigeria", "Consumer", 67.50, 15.0),
        Seed("TRANSCORP", "Transnational Corp", "Nigeria", "Consumer", 44.20, 45.0),
        Seed("BUAFOODS", "BUA Foods Plc", "Nigeria", "Consumer", 394.90, 710.0),

        // Cryptocurrencies & Commodities (22)
        Seed("BTC", "Bitcoin", "Crypto", "Crypto", 96420.00, 1905.0),
        Seed("ETH", "Ethereum", "Crypto", "Crypto", 3480.50, 419.0),
        Seed("SOL", "Solana", "Crypto", "Crypto", 218.40, 104.0),
        Seed("BNB", "BNB Chain", "Crypto", "Crypto", 694.20, 101.0),
        Seed("XRP", "Ripple XRP", "Crypto", "Crypto", 2.34, 134.0),
        Seed("ADA", "Cardano", "Crypto", "Crypto", 1.04, 37.0),
        Seed("AVAX", "Avalanche", "Crypto", "Crypto", 42.80, 17.0),
        Seed("LINK", "Chainlink", "Crypto", "Crypto", 24.65, 15.0),
        Seed("DOT", "Polkadot", "Crypto", "Crypto", 8.42, 12.0),
        Seed("DOGE", "Dogecoin", "Crypto", "Crypto", 0.384, 56.0),
        Seed("SUI", "Sui Network", "Crypto", "Crypto", 4.18, 12.0),
        Seed("TON", "Toncoin", "Crypto", "Crypto", 5.92, 15.0),
        Seed("GOLD", "Gold Spot (XAU/USD)", "Crypto", "Commodities", 2658.40, 1850.0),
        Seed("SILVER", "Silver Spot (XAG)", "Crypto", "Commodities", 30.45, 172.0),
        Seed("OIL", "Crude Oil WTI", "Crypto", "Commodities", 70.85, 620.0),
        Seed("BRENT", "Brent Crude Oil", "Crypto", "Commodities", 74.20, 680.0),
        Seed("NATGAS", "Natural Gas", "Crypto", "Commodities", 3.42, 140.0),
        Seed("COPPER", "High Grade Copper", "Crypto", "Commodities", 4.18, 210.0),
        Seed("PLAT", "Platinum Spot", "Crypto", "Commodities", 946.50, 88.0),
        Seed("COCOA", "Cocoa Futures", "Crypto", "Commodities", 10420.00, 45.0),
        Seed("WHEAT", "Wheat Futures", "Crypto", "Commodities", 548.20, 62.0),
        Seed("COFFEE", "Coffee Arabica", "Crypto", "Commodities", 324.80, 54.0),
    )

    fun createInitialIndices(): List<MarketIndex> = listOf(
        MarketIndex("SPX", "S&P 500", "US INDEX", 5984.25, 0.78, generateHistory(5984.0, 24, 0.007), "AAPL", false),
        MarketIndex("NDX", "NASDAQ 100", "TECH", 21148.60, 1.24, generateHistory(21148.0, 24, 0.01), "NVDA", false),
        MarketIndex("NGX", "NGX All-Share", "LAGOS", 101428.50, 0.94, generateHistory(101428.0, 24, 0.006), "DANGCEM", false),
        MarketIndex("BTC", "Bitcoin", "CRYPTO", 96420.00, 2.15, generateHistory(96420.0, 24, 0.016), "BTC", true),
        MarketIndex("GOLD", "Gold Spot", "XAU/USD", 2658.40, 0.42, generateHistory(2658.0, 24, 0.005), "GOLD", true),
        MarketIndex("OIL", "Crude Oil WTI", "ENERGY", 70.85, -0.64, generateHistory(70.85, 24, 0.012), "OIL", true),
    )

    fun createInitialAssets(): List<Asset> = SEED_ASSETS.map { s ->
        val vol = if (s.market == "Crypto") 0.022 else 0.013
        val history = generateHistory(s.price, 70, vol)
        val latest = history.last()
        val prev = history[history.size - 2]
        val chgPct = ((latest.c - prev.c) / prev.c) * 100.0
        Asset(
            symbol = s.symbol,
            name = s.name,
            market = s.market,
            sector = s.sector,
            currency = if (s.market == "Nigeria") CurrencyMode.NGN else CurrencyMode.USD,
            price = latest.c,
            openPrice = prev.c,
            change = chgPct,
            volume = ((1.5 + Random.nextDouble() * 48.0) * 1_000_000.0).roundToLong(),
            marketCap = s.capB * 1_000_000_000.0,
            pe = Formatters.round1(11.0 + Random.nextDouble() * 38.0),
            eps = Formatters.round2(latest.c / (12.0 + Random.nextDouble() * 25.0)),
            divYield = Formatters.round2(if (s.market == "Crypto") 0.0 else Random.nextDouble() * 5.2),
            beta = Formatters.round2(0.65 + Random.nextDouble() * 1.15),
            high52 = Formatters.round2(latest.c * (1.12 + Random.nextDouble() * 0.25)),
            low52 = Formatters.round2(latest.c * (0.62 + Random.nextDouble() * 0.22)),
            history = history
        )
    }

    val TICKER_SYMBOLS = listOf(
        "AAPL", "NVDA", "TSLA", "MSFT", "AMZN", "META", "GOOGL",
        "DANGCEM", "MTNN", "GTCO", "ZENITHBANK", "AIRTELAFRI",
        "BTC", "ETH", "GOLD", "OIL"
    )

    val HEAT_ROWS = listOf(
        listOf(HeatPick("NVDA", 1.6f), HeatPick("AAPL", 1.2f), HeatPick("MSFT", 1.2f)),
        listOf(HeatPick("AMZN", 1.0f), HeatPick("JPM", 1.2f), HeatPick("DANGCEM", 1.0f), HeatPick("MTNN", 1.0f)),
        listOf(HeatPick("XOM", 1.2f), HeatPick("GTCO", 1.0f), HeatPick("META", 1.0f), HeatPick("SEPLAT", 1.0f)),
        listOf(HeatPick("KO", 1.0f), HeatPick("AIRTELAFRI", 1.1f), HeatPick("WMT", 1.0f), HeatPick("ZENITHBANK", 1.1f)),
    )

    val DEFAULT_WATCHLIST = listOf("NVDA", "AAPL", "DANGCEM", "MTNN", "GTCO", "BTC", "GOLD")

    val DEFAULT_ALERTS = listOf(
        PriceAlert(1L, "NVDA", AlertCondition.ABOVE, 150.0),
        PriceAlert(2L, "BTC", AlertCondition.ABOVE, 98000.0)
    )

    val DEFAULT_PORTFOLIO = PortfolioState(
        cashUSD = 3225.81,
        holdings = listOf(
            Holding("NVDA", 18.0, 128.40),
            Holding("AAPL", 9.0, 218.00),
            Holding("DANGCEM", 3200.0, 445.00 / FX_RATE),
            Holding("MTNN", 4500.0, 198.00 / FX_RATE),
            Holding("BTC", 0.015, 89200.00)
        ),
        initialEquityUSD = 10000.00,
        milestoneReached = false
    )

    val INITIAL_NOTIFICATIONS = listOf(
        TerminalNotification("n-1", "Terminal Synced", "127 live feeds connected across NYSE, NASDAQ & NGX.", "Just now"),
        TerminalNotification("n-2", "Momentum Breakout", "NVDA institutional orderflow surged +18% above 20D avg.", "4m ago"),
        TerminalNotification("n-3", "NGX Liquidity Alert", "DANGCEM & MTNN block cross detected on Lagos floor.", "12m ago")
    )

    val NEWS_ARTICLES = listOf(
        NewsArticle(
            1, "US Markets", "12m ago", "Bullish", "NVDA",
            "Hyperscaler AI Capex Accelerates Into 2027 as Blackwell Rack Shipments Scale",
            "Institutional channel checks indicate cloud infrastructure spend outpacing prior consensus by 18%.",
            "Major US cloud providers have expanded multi-quarter GPU cluster commitments ahead of Q1 earnings, reinforcing structural demand across semiconductor supply chains. Desk flow telemetry indicates heavy call skew at the $150 strike alongside sustained sovereign wealth accumulation.\n\nAnalysts note gross margin resilience above 74% despite next-generation packaging ramp costs, keeping NVIDIA and Broadcom at the top of institutional momentum screens."
        ),
        NewsArticle(
            2, "Nigeria NGX", "28m ago", "Bullish", "DANGCEM",
            "NGX Industrials & Tier-1 Banks Lead Lagos Rally Amid FX Liquidity Stabilization",
            "Foreign portfolio inflows return to Nigerian blue-chips as Dangote Cement, GTCO, and Seplat post heavy block trades.",
            "Equities on the Nigerian Exchange extended weekly gains as domestic pension funds and offshore frontier desks stepped up accumulation across Dangote Cement, Zenith Bank, and GTCO. Improved interbank dollar liquidity and robust net interest margins have anchored Tier-1 banking valuations.\n\nMarket breadth closed positive with energy counter Seplat and telecom leader MTNN recording above-average institutional turnover."
        ),
        NewsArticle(
            3, "Crypto", "44m ago", "Bullish", "BTC",
            "Spot Bitcoin ETF Inflows Cross $1.4B Weekly Pace as Sovereign Reserves Tighten Supply",
            "Exchange BTC balances hit multi-year lows while institutional custody demand absorbs miner issuance.",
            "Digital asset desks report persistent spot absorption during US and European trading windows, driving Bitcoin near key psychological resistance. Derivatives funding rates remain healthy without excessive retail leverage, signaling spot-driven accumulation.\n\nEthereum and Solana have tracked higher on L1 fee revenue expansion and real-world asset tokenization settlements."
        ),
        NewsArticle(
            4, "Macro", "1h ago", "Neutral", "GOLD",
            "Central Bank Gold Accumulation Offsets Real Yield Volatility Ahead of Policy Minutes",
            "Spot XAU holds near $2,650/oz as reserve managers diversify duration exposure.",
            "Sovereign reserve diversification continues to provide a firm structural floor under bullion prices even as fixed-income traders recalibrate rate paths. Desk strategists maintain balanced allocations across quality equities, short-duration credit, and precious metals."
        ),
        NewsArticle(
            5, "Nigeria NGX", "2h ago", "Bullish", "MTNN",
            "MTN Nigeria Data & Fintech ARPU Expansion Offsets Infrastructure Cost Pressures",
            "4G/5G enterprise adoption and MoMo wallet transaction velocity lift core EBITDA outlook.",
            "Telecom sector checks highlight accelerating broadband monetization across Lagos, Abuja, and Port Harcourt commercial corridors. Reduced FX translation headwinds and tower lease optimization are expected to bolster free cash flow conversion over the coming quarters."
        ),
        NewsArticle(
            6, "Macro", "3h ago", "Bearish", "OIL",
            "Crude Oil WTI Consolidates Lower as Non-OPEC Supply Growth Meets Mixed Refinery Runs",
            "Energy traders monitor inventory builds at Cushing alongside seasonal demand shifts.",
            "Front-month WTI futures edged lower in cautious trading as traders balanced geopolitical risk premia against resilient Americas production output. Integrated majors remain focused on disciplined capital returns and downstream margin capture."
        )
    )
}
