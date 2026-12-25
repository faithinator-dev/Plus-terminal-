package com.pulseterminal.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pulseterminal.app.data.MarketData
import com.pulseterminal.app.ui.components.PulseCard
import com.pulseterminal.app.ui.components.SegmentedPills
import com.pulseterminal.app.ui.theme.PulseColors
import com.pulseterminal.app.viewmodel.TerminalViewModel

@Composable
fun NewsScreen(vm: TerminalViewModel) {
    val categories = listOf("ALL", "US Markets", "Nigeria NGX", "Crypto", "Macro")
    var selectedCat by remember { mutableStateOf("ALL") }

    val articles = remember(selectedCat) {
        if (selectedCat == "ALL") MarketData.NEWS_ARTICLES
        else MarketData.NEWS_ARTICLES.filter { it.cat == selectedCat }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column {
                Text(
                    "Institutional Wire",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = PulseColors.TextPrimary
                )
                Text(
                    "Global desk briefings across US equities, NGX, crypto & macro",
                    fontSize = 11.5.sp,
                    color = PulseColors.TextSecondary
                )
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
            ) {
                SegmentedPills(
                    items = categories.map { it to it },
                    selected = selectedCat,
                    onSelect = { selectedCat = it }
                )
            }
        }

        items(articles, key = { it.id }) { article ->
            val sentColor = when (article.sentiment) {
                "Bullish" -> PulseColors.Green
                "Bearish" -> PulseColors.Red
                else -> PulseColors.Gold
            }
            PulseCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { vm.readingArticle = article }
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(PulseColors.GoldDim)
                                .border(1.dp, PulseColors.BorderGold, RoundedCornerShape(6.dp))
                                .padding(horizontal = 7.dp, vertical = 2.dp)
                        ) {
                            Text(
                                article.cat,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = PulseColors.Gold
                            )
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(sentColor.copy(alpha = 0.14f))
                                .padding(horizontal = 7.dp, vertical = 2.dp)
                        ) {
                            Text(
                                article.sentiment.uppercase(),
                                fontSize = 9.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = sentColor
                            )
                        }
                    }
                    Text(
                        article.time,
                        fontSize = 10.5.sp,
                        fontFamily = FontFamily.Monospace,
                        color = PulseColors.TextMuted
                    )
                }

                Spacer(Modifier.height(8.dp))
                Text(
                    article.title,
                    fontSize = 14.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = PulseColors.TextPrimary,
                    lineHeight = 20.sp
                )
                Spacer(Modifier.height(5.dp))
                Text(
                    article.summary,
                    fontSize = 12.sp,
                    color = PulseColors.TextSecondary,
                    lineHeight = 17.sp
                )
                Spacer(Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .border(1.dp, PulseColors.Border, RoundedCornerShape(6.dp))
                            .clickable { vm.detailSymbol = article.ticker }
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Text(
                            "$${article.ticker}",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            color = PulseColors.Cyan
                        )
                    }
                    Text(
                        "Read full brief ->",
                        fontSize = 11.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = PulseColors.Gold
                    )
                }
            }
        }
    }
}
