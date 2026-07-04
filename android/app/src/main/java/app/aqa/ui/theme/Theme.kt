package app.aqa.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

private val LightColorScheme = lightColorScheme(
    primary = AQATokens.Colors.Light.primary,
    onPrimary = AQATokens.Colors.Light.primaryForeground,
    secondary = AQATokens.Colors.Light.secondary,
    background = AQATokens.Colors.Light.background,
    surface = AQATokens.Colors.Light.surfacePrimary,
    onBackground = AQATokens.Colors.Light.textPrimary,
    onSurface = AQATokens.Colors.Light.textPrimary,
    outline = AQATokens.Colors.Light.border,
    error = AQATokens.Colors.Light.danger
)

private val DarkColorScheme = darkColorScheme(
    primary = AQATokens.Colors.Dark.primary,
    onPrimary = AQATokens.Colors.Dark.primaryForeground,
    secondary = AQATokens.Colors.Dark.secondary,
    background = AQATokens.Colors.Dark.background,
    surface = AQATokens.Colors.Dark.surfacePrimary,
    onBackground = AQATokens.Colors.Dark.textPrimary,
    onSurface = AQATokens.Colors.Dark.textPrimary,
    outline = AQATokens.Colors.Dark.border,
    error = AQATokens.Colors.Dark.danger
)



@Composable
fun AQATheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
