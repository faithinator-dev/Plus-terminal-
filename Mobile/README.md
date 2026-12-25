# PULSE TERMINAL — Android (Kotlin + Jetpack Compose)

Native Android implementation of **PULSE TERMINAL** using Kotlin, Jetpack Compose, Material 3, Coroutines, and Canvas financial charting.

## Open & Run in Android Studio
1. Open **Android Studio** (Ladybug / 2024.2 or newer).
2. Choose **File → Open** and select the `Mobile/` folder.
3. Let Gradle sync (downloads Compose BOM, Material Icons, Coroutines, and Gson automatically).
4. Select an Android emulator or device (API 26+) and click **Run ▶**.

## Included Features
- **Live 1.5s Market Engine** across all **127 instruments** (83 US equities, 22 Nigeria NGX stocks, 22 Crypto & Commodities) and 6 macro indices.
- **Interactive Touch Chart** (Candlestick, Line, Area) with timeframe pills (`1D / 1W / 1M / 1Y`), MA20 overlay, volume bars, and drag crosshair OHLCV readout.
- **Dashboard, Markets, Screener, Portfolio, Watchlist & Price Alerts, News Wire, AI Quant Analyst, and Settings** screens.
- **USD / NGN (`₦1,550`) live conversion** across Portfolio KPIs, donut allocation chart, 30-day equity curve, holdings, and order ticket.
- **Persistent Local Storage** via `SharedPreferences` + Gson for Watchlist, Price Alerts, Portfolio, Currency, and Tick Speed.
- **Stock Detail Fundamentals Sheet** with intraday range bar, analyst consensus breakdown, and one-tap Chart / Trade / AI actions.
