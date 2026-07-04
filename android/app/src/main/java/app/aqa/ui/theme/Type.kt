package app.aqa.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val Typography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.display.weight,
        fontSize = AQATokens.Typography.display.size,
        letterSpacing = AQATokens.Typography.display.letterSpacing
    ),
    headlineLarge = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.h1.weight,
        fontSize = AQATokens.Typography.h1.size,
        letterSpacing = AQATokens.Typography.h1.letterSpacing
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.h2.weight,
        fontSize = AQATokens.Typography.h2.size,
        letterSpacing = AQATokens.Typography.h2.letterSpacing
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.h3.weight,
        fontSize = AQATokens.Typography.h3.size,
        letterSpacing = AQATokens.Typography.h3.letterSpacing
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.body.weight,
        fontSize = AQATokens.Typography.body.size,
        letterSpacing = AQATokens.Typography.body.letterSpacing
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.caption.weight,
        fontSize = AQATokens.Typography.caption.size,
        letterSpacing = AQATokens.Typography.caption.letterSpacing
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.Default,
        fontWeight = AQATokens.Typography.label.weight,
        fontSize = AQATokens.Typography.label.size,
        letterSpacing = AQATokens.Typography.label.letterSpacing
    )
)
