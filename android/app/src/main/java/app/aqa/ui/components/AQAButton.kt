package app.aqa.ui.components

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import app.aqa.ui.theme.AQATokens

@Composable
fun AQAButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    isLoading: Boolean = false,
    isSecondary: Boolean = false,
    isDanger: Boolean = false
) {
    val backgroundColor = when {
        isDanger -> AQATokens.Colors.Light.danger
        isSecondary -> AQATokens.Colors.Light.surfaceSecondary
        else -> AQATokens.Colors.Light.primary
    }
    
    val contentColor = when {
        isSecondary -> AQATokens.Colors.Light.textPrimary
        else -> AQATokens.Colors.Light.primaryForeground
    }

    androidx.compose.material3.Button(
        onClick = onClick,
        modifier = modifier
            .fillMaxWidth()
            .height(52.dp),
        enabled = enabled && !isLoading,
        shape = RoundedCornerShape(AQATokens.Radius.sm),
        colors = ButtonDefaults.buttonColors(
            containerColor = backgroundColor,
            contentColor = contentColor,
            disabledContainerColor = AQATokens.Colors.Light.surfaceTertiary,
            disabledContentColor = AQATokens.Colors.Light.textSecondary
        ),
        contentPadding = PaddingValues(horizontal = 16.dp)
    ) {
        if (isLoading) {
            androidx.compose.material3.CircularProgressIndicator(
                color = contentColor,
                modifier = Modifier.androidx.compose.foundation.layout.size(24.dp),
                strokeWidth = 2.5.dp
            )
        } else {
            Text(
                text = text,
                fontSize = AQATokens.Typography.body.size,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = AQATokens.Typography.body.letterSpacing
            )
        }
    }
}
