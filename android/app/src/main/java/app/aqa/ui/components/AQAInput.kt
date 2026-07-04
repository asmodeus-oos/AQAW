package app.aqa.ui.components

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.input.VisualTransformation
import app.aqa.ui.theme.AQATokens

@Composable
fun AQAInput(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    visualTransformation: VisualTransformation = VisualTransformation.None
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label, color = AQATokens.Colors.Light.textSecondary) },
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(AQATokens.Radius.base),
        singleLine = true,
        visualTransformation = visualTransformation,
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = AQATokens.Colors.Light.primary,
            unfocusedBorderColor = AQATokens.Colors.Light.border,
            focusedTextColor = AQATokens.Colors.Light.textPrimary,
            unfocusedTextColor = AQATokens.Colors.Light.textPrimary,
            cursorColor = AQATokens.Colors.Light.primary
        )
    )
}
