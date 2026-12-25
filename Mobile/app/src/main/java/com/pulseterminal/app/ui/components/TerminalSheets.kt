package com.pulseterminal.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Newspaper
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.ShowChart
import androidx.compose.material.icons.outlined.Star
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.pulseterminal.app.data.AlertCondition
import com.pulseterminal.app.data.Formatters
import com.pulseterminal.app.data.TerminalTab
import com.pulseterminal.app.data.TradeSide
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel
import kotlin.math.abs

@Composable
private fun TerminalDialogCard(
    onDismiss: () -> Unit,
    content: @Composable () -> Unit
) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth(0.93f)
                .heightIn(max = 680.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(PulseColors.Navy)
                .border(1.dp, PulseColors.Border, RoundedCornerShape(20.dp))
                .padding(16.dp)
        ) {
            content()
        }
    }
}

@Composable
fun StockDetailSheet(vm: TerminalViewModel) {
    val sym = vm.detailSymbol ?: return
    val a = vm.findAsset(sym) ?: return
    val isPos = a.change >= 0
    val starred = vm.watchlist.contains(a.symbol)
    val dayLow = a.history.takeLast(12).minOfOrNull { it.l } ?: (a.price * 0.98)
    val dayHigh = a.history.takeLast(12).maxOfOrNull { it.h } ?: (a.price * 1.02)
    val rangePos = ((a.price - dayLow) / (dayHigh - dayLow).coerceAtLeast(0.0001)).toFloat().coerceIn(0.05f, 0.95f)

    // Deterministic analyst consensus split
    val seed = abs(a.symbol.hashCode())
    val buyPct = if (a.change >= 0) 58 + (seed % 18) else 38 + (seed % 16)
    val holdPct = 18 + (seed % 10)
    val sellPct = (100 - buyPct - holdPct).coerceAtLeast(5)

    TerminalDialogCard(onDismiss = { vm.detailSymbol = null }) {
        Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(a.symbol, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(PulseColors.GoldDim)
                                .border(1.dp, PulseColors.BorderGold, RoundedCornerShape(6.dp))
                                .padding(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Text("${a.market} · ${a.sector}", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                        }
                    }
                    Text(a.name, fontSize = 13.sp, color = PulseColors.TextSecondary)
                }
                IconButton(onClick = { vm.detailSymbol = null }, modifier = Modifier.size(30.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }

            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(Formatters.formatAssetPrice(a), fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                Text(Formatters.formatPct(a.change), fontSize = 14.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = if (isPos) PulseColors.Green else PulseColors.Red)
            }

            Spacer(Modifier.height(12.dp))
            Sparkline(a.history, isPos, modifier = Modifier.fillMaxWidth().height(54.dp))

            Spacer(Modifier.height(12.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                DetailActionButton("Chart", Icons.Outlined.ShowChart, PulseColors.TextPrimary, Modifier.weight(1f)) {
                    vm.selectChartStock(a.symbol)
                    vm.detailSymbol = null
                }
                DetailActionButton("Trade", null, PulseColors.Void, Modifier.weight(1f), bg = PulseColors.Gold) {
                    vm.detailSymbol = null
                    vm.tradeModalSymbol = a.symbol
                }
                DetailActionButton(
                    if (starred) "Saved" else "Star",
                    if (starred) Icons.Outlined.Star else Icons.Outlined.StarOutline,
                    if (starred) PulseColors.Gold else PulseColors.TextPrimary,
                    Modifier.weight(1f)
                ) {
                    vm.toggleWatchlist(a.symbol)
                }
                DetailActionButton("AI", Icons.Outlined.AutoAwesome, PulseColors.Cyan, Modifier.weight(1f)) {
                    vm.detailSymbol = null
                    vm.askAiAbout(a.symbol)
                }
            }

            Spacer(Modifier.height(14.dp))
            Text("Intraday Range", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextSecondary)
            Spacer(Modifier.height(6.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(CircleShape)
                    .background(Color(0x18FFFFFF))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(rangePos)
                        .fillMaxHeight()
                        .clip(CircleShape)
                        .background(if (isPos) PulseColors.Green else PulseColors.Red)
                )
            }
            Row(modifier = Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(Formatters.formatAssetPrice(a, dayLow), fontSize = 10.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextMuted)
                Text(Formatters.formatAssetPrice(a, dayHigh), fontSize = 10.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextMuted)
            }

            Spacer(Modifier.height(14.dp))
            Text("Key Fundamentals", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextSecondary)
            Spacer(Modifier.height(8.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatTile("Market Cap", Formatters.formatCompact(a.marketCap), Modifier.weight(1f))
                    StatTile("P/E Ratio", "${a.pe}x", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatTile("EPS (TTM)", Formatters.formatAssetPrice(a, a.eps), Modifier.weight(1f))
                    StatTile("Div Yield", "${a.divYield}%", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatTile("52W High / Low", "${Formatters.formatAssetPrice(a, a.high52)} / ${Formatters.formatAssetPrice(a, a.low52)}", Modifier.weight(1f))
                    StatTile("Volume / Beta", "${Formatters.formatCompact(a.volume.toDouble())} · ${a.beta}", Modifier.weight(1f))
                }
            }

            Spacer(Modifier.height(14.dp))
            Text("Analyst Consensus", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextSecondary)
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(10.dp)
                    .clip(CircleShape)
            ) {
                Box(Modifier.weight(buyPct.toFloat()).fillMaxHeight().background(PulseColors.Green))
                Box(Modifier.weight(holdPct.toFloat()).fillMaxHeight().background(PulseColors.Gold))
                Box(Modifier.weight(sellPct.toFloat()).fillMaxHeight().background(PulseColors.Red))
            }
            Row(modifier = Modifier.fillMaxWidth().padding(top = 5.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Buy $buyPct%", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PulseColors.Green)
                Text("Hold $holdPct%", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                Text("Sell $sellPct%", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PulseColors.Red)
            }

            Spacer(Modifier.height(12.dp))
            Text(
                "${a.name} (${a.symbol}) trades on the ${a.market} venue within the ${a.sector} sector. Simulated real-time feed reflects institutional liquidity swings for portfolio testing and strategy analysis.",
                fontSize = 11.5.sp,
                color = PulseColors.TextSecondary,
                lineHeight = 16.5.sp
            )
        }
    }
}

@Composable
private fun DetailActionButton(
    label: String,
    icon: ImageVector?,
    contentColor: Color,
    modifier: Modifier = Modifier,
    bg: Color = Color(0x0DFFFFFF),
    onClick: () -> Unit
) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(bg)
            .border(1.dp, if (bg == PulseColors.Gold) PulseColors.Gold else PulseColors.Border, RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = label, tint = contentColor, modifier = Modifier.size(14.dp))
            Spacer(Modifier.width(4.dp))
        }
        Text(label, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = contentColor)
    }
}

@Composable
private fun StatTile(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(PulseColors.Card)
            .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
            .padding(horizontal = 10.dp, vertical = 8.dp)
    ) {
        Text(label, fontSize = 10.sp, color = PulseColors.TextMuted)
        Spacer(Modifier.height(2.dp))
        Text(value, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun TradeDialog(vm: TerminalViewModel) {
    val initialSym = vm.tradeModalSymbol ?: return
    var selectedSym by remember(initialSym) { mutableStateOf(initialSym) }
    var side by remember { mutableStateOf(TradeSide.BUY) }
    var qtyText by remember { mutableStateOf("1") }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var filledMsg by remember { mutableStateOf<String?>(null) }
    var pickingAsset by remember { mutableStateOf(false) }

    val asset = vm.findAsset(selectedSym) ?: vm.assets.first()
    val qty = qtyText.toDoubleOrNull() ?: 0.0
    val unitUSD = Formatters.toUSD(asset, asset.price)
    val estTotalUSD = unitUSD * qty

    TerminalDialogCard(onDismiss = { vm.tradeModalSymbol = null }) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Paper Trade Execution", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                IconButton(onClick = { vm.tradeModalSymbol = null }, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }

            if (filledMsg != null) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(Icons.Outlined.CheckCircle, contentDescription = null, tint = PulseColors.Green, modifier = Modifier.size(48.dp))
                    Spacer(Modifier.height(10.dp))
                    Text("Order Filled", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.Green)
                    Text(filledMsg ?: "", fontSize = 12.5.sp, color = PulseColors.TextSecondary)
                    Spacer(Modifier.height(16.dp))
                    Button(
                        onClick = { vm.tradeModalSymbol = null },
                        colors = ButtonDefaults.buttonColors(containerColor = PulseColors.Gold, contentColor = PulseColors.Void),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Done", fontWeight = FontWeight.Bold)
                    }
                }
            } else {
                SegmentedPills(
                    items = listOf(TradeSide.BUY to "BUY", TradeSide.SELL to "SELL"),
                    selected = side,
                    onSelect = {
                        side = it
                        errorMsg = null
                    },
                    modifier = Modifier.fillMaxWidth()
                )

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(PulseColors.Card)
                        .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                        .clickable { pickingAsset = !pickingAsset }
                        .padding(horizontal = 12.dp, vertical = 10.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text("Instrument", fontSize = 10.sp, color = PulseColors.TextMuted)
                            Text("${asset.symbol} · ${asset.name}", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                        }
                        Text(Formatters.formatAssetPrice(asset), fontSize = 13.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                    }
                }

                if (pickingAsset) {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 170.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(PulseColors.CardElevated)
                            .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                    ) {
                        items(vm.assets, key = { it.symbol }) { a ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        selectedSym = a.symbol
                                        pickingAsset = false
                                    }
                                    .padding(horizontal = 12.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("${a.symbol} · ${a.name}", fontSize = 12.sp, color = PulseColors.TextPrimary, maxLines = 1, modifier = Modifier.weight(1f))
                                Text(Formatters.formatAssetPrice(a), fontSize = 11.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                            }
                        }
                    }
                }

                OutlinedTextField(
                    value = qtyText,
                    onValueChange = {
                        qtyText = it
                        errorMsg = null
                    },
                    label = { Text("Quantity", color = PulseColors.TextSecondary) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = PulseColors.BorderGold,
                        unfocusedBorderColor = PulseColors.Border,
                        focusedTextColor = PulseColors.TextPrimary,
                        unfocusedTextColor = PulseColors.TextPrimary,
                        focusedContainerColor = PulseColors.Card,
                        unfocusedContainerColor = PulseColors.Card,
                        cursorColor = PulseColors.Gold
                    )
                )

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(PulseColors.Card)
                        .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Unit Price", fontSize = 11.5.sp, color = PulseColors.TextSecondary)
                        Text(Formatters.formatPortfolioMoney(unitUSD, vm.currency), fontSize = 11.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Estimated Total", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                        Text(Formatters.formatPortfolioMoney(estTotalUSD, vm.currency), fontSize = 12.5.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Available Cash", fontSize = 11.sp, color = PulseColors.TextMuted)
                        Text(Formatters.formatPortfolioMoney(vm.portfolio.cashUSD, vm.currency), fontSize = 11.sp, fontFamily = FontFamily.Monospace, color = PulseColors.Cyan)
                    }
                }

                if (errorMsg != null) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(PulseColors.RedDim)
                            .border(1.dp, PulseColors.Red.copy(alpha = 0.4f), RoundedCornerShape(8.dp))
                            .padding(horizontal = 10.dp, vertical = 7.dp)
                    ) {
                        Text(errorMsg ?: "", fontSize = 11.5.sp, color = PulseColors.Red, fontWeight = FontWeight.SemiBold)
                    }
                }

                Button(
                    onClick = {
                        val err = vm.executeTrade(asset.symbol, side, qty)
                        if (err != null) {
                            errorMsg = err
                        } else {
                            filledMsg = "${side.name} $qty ${asset.symbol} at ${Formatters.formatAssetPrice(asset)}"
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(46.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (side == TradeSide.BUY) PulseColors.Green else PulseColors.Red,
                        contentColor = PulseColors.Void
                    )
                ) {
                    Text(
                        if (side == TradeSide.BUY) "Submit Buy Order" else "Submit Sell Order",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 13.5.sp
                    )
                }
            }
        }
    }
}

@Composable
fun PriceAlertDialog(vm: TerminalViewModel) {
    val initialSym = vm.alertModalSymbol ?: return
    var selectedSym by remember(initialSym) { mutableStateOf(initialSym) }
    var condition by remember { mutableStateOf(AlertCondition.ABOVE) }
    val asset = vm.findAsset(selectedSym) ?: vm.assets.first()
    var targetText by remember(selectedSym) { mutableStateOf(String.format("%.2f", asset.price * 1.03)) }
    var pickingAsset by remember { mutableStateOf(false) }

    TerminalDialogCard(onDismiss = { vm.alertModalSymbol = null }) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Arm Price Alert", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                IconButton(onClick = { vm.alertModalSymbol = null }, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(PulseColors.Card)
                    .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                    .clickable { pickingAsset = !pickingAsset }
                    .padding(horizontal = 12.dp, vertical = 10.dp)
            ) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("${asset.symbol} · ${asset.name}", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
                    Text(Formatters.formatAssetPrice(asset), fontSize = 12.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                }
            }

            if (pickingAsset) {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 160.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(PulseColors.CardElevated)
                        .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                ) {
                    items(vm.assets, key = { it.symbol }) { a ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    selectedSym = a.symbol
                                    pickingAsset = false
                                }
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("${a.symbol} · ${a.name}", fontSize = 12.sp, color = PulseColors.TextPrimary, maxLines = 1, modifier = Modifier.weight(1f))
                            Text(Formatters.formatAssetPrice(a), fontSize = 11.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.Gold)
                        }
                    }
                }
            }

            SegmentedPills(
                items = listOf(AlertCondition.ABOVE to "Crosses Above", AlertCondition.BELOW to "Drops Below"),
                selected = condition,
                onSelect = { condition = it },
                modifier = Modifier.fillMaxWidth()
            )

            OutlinedTextField(
                value = targetText,
                onValueChange = { targetText = it },
                label = { Text("Target Price", color = PulseColors.TextSecondary) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = PulseColors.BorderGold,
                    unfocusedBorderColor = PulseColors.Border,
                    focusedTextColor = PulseColors.TextPrimary,
                    unfocusedTextColor = PulseColors.TextPrimary,
                    focusedContainerColor = PulseColors.Card,
                    unfocusedContainerColor = PulseColors.Card,
                    cursorColor = PulseColors.Gold
                )
            )

            Button(
                onClick = {
                    val target = targetText.toDoubleOrNull() ?: 0.0
                    if (target > 0.0) {
                        vm.addAlert(asset.symbol, condition, target)
                        vm.alertModalSymbol = null
                    }
                },
                modifier = Modifier.fillMaxWidth().height(44.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = PulseColors.Gold, contentColor = PulseColors.Void)
            ) {
                Text("Create Alert", fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}

@Composable
fun NewsReaderDialog(vm: TerminalViewModel) {
    val article = vm.readingArticle ?: return
    val sentColor = when (article.sentiment) {
        "Bullish" -> PulseColors.Green
        "Bearish" -> PulseColors.Red
        else -> PulseColors.Gold
    }
    TerminalDialogCard(onDismiss = { vm.readingArticle = null }) {
        Column(modifier = Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(article.cat, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                    Text(article.sentiment.uppercase(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = sentColor)
                    Text(article.time, fontSize = 10.5.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextMuted)
                }
                IconButton(onClick = { vm.readingArticle = null }, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }
            Text(article.title, fontSize = 16.5.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary, lineHeight = 22.sp)
            Text(article.summary, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, color = PulseColors.Gold, lineHeight = 18.sp)
            HorizontalDivider(color = PulseColors.Border)
            Text(article.body, fontSize = 12.5.sp, color = PulseColors.TextSecondary, lineHeight = 19.sp)
            Spacer(Modifier.height(6.dp))
            Button(
                onClick = {
                    val ticker = article.ticker
                    vm.readingArticle = null
                    vm.detailSymbol = ticker
                },
                modifier = Modifier.fillMaxWidth().height(42.dp),
                shape = RoundedCornerShape(10.dp),
                colors = ButtonDefaults.buttonColors(containerColor = PulseColors.Gold, contentColor = PulseColors.Void)
            ) {
                Text("Inspect ${article.ticker}", fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}

@Composable
fun SearchDialog(vm: TerminalViewModel) {
    if (!vm.searchSheetOpen) return
    var query by remember { mutableStateOf("") }
    val filtered = remember(query, vm.assets) {
        val q = query.trim().lowercase()
        if (q.isEmpty()) vm.assets.take(25)
        else vm.assets.filter {
            it.symbol.lowercase().contains(q) ||
                it.name.lowercase().contains(q) ||
                it.market.lowercase().contains(q) ||
                it.sector.lowercase().contains(q)
        }.take(30)
    }

    TerminalDialogCard(onDismiss = { vm.searchSheetOpen = false }) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Search 127 Instruments", fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                IconButton(onClick = { vm.searchSheetOpen = false }, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("Ticker, name, market, or sector…", color = PulseColors.TextMuted, fontSize = 12.5.sp) },
                leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null, tint = PulseColors.Gold) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = PulseColors.BorderGold,
                    unfocusedBorderColor = PulseColors.Border,
                    focusedTextColor = PulseColors.TextPrimary,
                    unfocusedTextColor = PulseColors.TextPrimary,
                    focusedContainerColor = PulseColors.Card,
                    unfocusedContainerColor = PulseColors.Card,
                    cursorColor = PulseColors.Gold
                )
            )
            LazyColumn(modifier = Modifier.fillMaxWidth().heightIn(max = 380.dp)) {
                items(filtered, key = { it.symbol }) { a ->
                    val isPos = a.change >= 0
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                vm.searchSheetOpen = false
                                vm.detailSymbol = a.symbol
                            }
                            .padding(vertical = 9.dp, horizontal = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(a.symbol, fontSize = 13.sp, fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = PulseColors.TextPrimary)
                            Text("${a.name} · ${a.market}", fontSize = 11.sp, color = PulseColors.TextSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text(Formatters.formatAssetPrice(a), fontSize = 12.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.SemiBold, color = PulseColors.TextPrimary)
                            Text(Formatters.formatPct(a.change), fontSize = 10.5.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = if (isPos) PulseColors.Green else PulseColors.Red)
                        }
                    }
                    HorizontalDivider(color = Color(0x0AFFFFFF))
                }
            }
        }
    }
}

@Composable
fun NotificationsDialog(vm: TerminalViewModel) {
    if (!vm.notifSheetOpen) return
    TerminalDialogCard(onDismiss = { vm.notifSheetOpen = false }) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Notifications", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (vm.notifications.isNotEmpty()) {
                        Text(
                            "Clear All",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = PulseColors.Red,
                            modifier = Modifier
                                .clickable { vm.clearNotifications() }
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                    IconButton(onClick = { vm.notifSheetOpen = false }, modifier = Modifier.size(28.dp)) {
                        Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                    }
                }
            }
            if (vm.notifications.isEmpty()) {
                Text("You're all caught up.", fontSize = 12.5.sp, color = PulseColors.TextMuted, modifier = Modifier.padding(vertical = 20.dp))
            } else {
                LazyColumn(modifier = Modifier.fillMaxWidth().heightIn(max = 360.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(vm.notifications, key = { it.id }) { n ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(PulseColors.Card)
                                .border(1.dp, PulseColors.Border, RoundedCornerShape(10.dp))
                                .padding(10.dp)
                        ) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(n.title, fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.Gold)
                                Text(n.time, fontSize = 10.sp, fontFamily = FontFamily.Monospace, color = PulseColors.TextMuted)
                            }
                            Spacer(Modifier.height(3.dp))
                            Text(n.body, fontSize = 11.5.sp, color = PulseColors.TextSecondary)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MoreMenuDialog(vm: TerminalViewModel, onDismiss: () -> Unit) {
    TerminalDialogCard(onDismiss = onDismiss) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("More Views", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.TextPrimary)
                IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = PulseColors.TextSecondary)
                }
            }
            MoreMenuRow(Icons.Outlined.Star, "Watchlist & Alerts", "${vm.watchlist.size} saved · ${vm.alerts.size} alerts") {
                vm.navigateTo(TerminalTab.WATCHLIST)
                onDismiss()
            }
            MoreMenuRow(Icons.Outlined.Newspaper, "Institutional Wire", "US, NGX, Crypto & Macro desk news") {
                vm.navigateTo(TerminalTab.NEWS)
                onDismiss()
            }
            MoreMenuRow(Icons.Outlined.Settings, "Terminal Settings", "Currency, tick speed, session & reset") {
                vm.navigateTo(TerminalTab.SETTINGS)
                onDismiss()
            }
        }
    }
}

@Composable
private fun MoreMenuRow(icon: ImageVector, title: String, subtitle: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(PulseColors.Card)
            .border(1.dp, PulseColors.Border, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = PulseColors.Gold, modifier = Modifier.size(22.dp))
        Spacer(Modifier.width(12.dp))
        Column {
            Text(title, fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = PulseColors.TextPrimary)
            Text(subtitle, fontSize = 11.sp, color = PulseColors.TextSecondary)
        }
    }
}

@Composable
fun MilestoneDialog(vm: TerminalViewModel) {
    val msg = vm.milestoneMessage ?: return
    TerminalDialogCard(onDismiss = { vm.milestoneMessage = null }) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(Icons.Outlined.CheckCircle, contentDescription = null, tint = PulseColors.Green, modifier = Modifier.size(52.dp))
            Text("Profit Milestone Reached!", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = PulseColors.Gold)
            Text(msg, fontSize = 13.sp, color = PulseColors.TextPrimary)
            Spacer(Modifier.height(6.dp))
            Button(
                onClick = { vm.milestoneMessage = null },
                colors = ButtonDefaults.buttonColors(containerColor = PulseColors.Gold, contentColor = PulseColors.Void),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Keep Trading", fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}
