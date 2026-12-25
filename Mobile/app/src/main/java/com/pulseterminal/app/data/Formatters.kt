package com.pulseterminal.app.data

import java.text.NumberFormat
import java.util.Locale
import kotlin.math.round

object Formatters {
    fun round1(v: Double): Double = round(v * 10.0) / 10.0
    fun round2(v: Double): Double = round(v * 100.0) / 100.0

    fun toUSD(asset: Asset, value: Double = asset.price): Double =
        if (asset.currency == CurrencyMode.NGN) value / MarketData.FX_RATE else value

    fun formatAssetPrice(asset: Asset, price: Double = asset.price): String {
        val prefix = if (asset.currency == CurrencyMode.NGN) "₦" else "$"
        val decimals = when {
            price < 2.0 -> 4
            price < 20.0 -> 3
            else -> 2
        }
        val nf = NumberFormat.getNumberInstance(Locale.US).apply {
            minimumFractionDigits = decimals
            maximumFractionDigits = decimals
        }
        return prefix + nf.format(price)
    }

    fun formatPortfolioMoney(usdAmount: Double, currency: CurrencyMode): String {
        val isNgn = currency == CurrencyMode.NGN
        val amount = if (isNgn) usdAmount * MarketData.FX_RATE else usdAmount
        val nf = NumberFormat.getNumberInstance(Locale.US).apply {
            minimumFractionDigits = 2
            maximumFractionDigits = 2
        }
        return (if (isNgn) "₦" else "$") + nf.format(amount)
    }

    fun formatIndexPrice(idx: MarketIndex): String {
        val nf = NumberFormat.getNumberInstance(Locale.US).apply {
            minimumFractionDigits = 2
            maximumFractionDigits = 2
        }
        return (if (idx.isCurrency) "$" else "") + nf.format(idx.price)
    }

    fun formatPct(pct: Double): String {
        val sign = if (pct >= 0) "+" else ""
        return "$sign${String.format(Locale.US, "%.2f", pct)}%"
    }

    fun formatCompact(num: Double): String = when {
        num >= 1e12 -> "$" + String.format(Locale.US, "%.2f", num / 1e12) + "T"
        num >= 1e9 -> "$" + String.format(Locale.US, "%.1f", num / 1e9) + "B"
        num >= 1e6 -> String.format(Locale.US, "%.1f", num / 1e6) + "M"
        else -> NumberFormat.getNumberInstance(Locale.US).format(num.toLong())
    }
}
