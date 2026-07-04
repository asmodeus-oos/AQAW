package app.aqa.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import app.aqa.ui.theme.AQATokens

@Composable
fun AQACard(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    Box(
        modifier = modifier
            .shadow(
                elevation = 8.dp,
                shape = RoundedCornerShape(AQATokens.Radius.xl),
                ambientColor = Color.Black.copy(alpha = 0.04f),
                spotColor = Color.Black.copy(alpha = 0.02f)
            )
            .clip(RoundedCornerShape(AQATokens.Radius.xl))
            .background(AQATokens.Colors.Light.surfacePrimary)
            .border(
                width = 0.5.dp,
                color = Color.Black.copy(alpha = 0.04f),
                shape = RoundedCornerShape(AQATokens.Radius.xl)
            )
            .padding(24.dp),
        content = content
    )
}
