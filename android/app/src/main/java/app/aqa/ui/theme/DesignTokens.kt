package app.aqa.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.text.font.FontWeight

object AQATokens {
    object Colors {
        object Light {
            val background = Color(0xFFF2F2F7)
            val surfacePrimary = Color(0xFFFFFFFF)
            val surfaceSecondary = Color(0xFFF2F2F7)
            val surfaceTertiary = Color(0xFFE5E5EA)
            val textPrimary = Color(0xFF000000)
            val textSecondary = Color(0xFF8E8E93)
            val border = Color(0xFFC6C6C8)
            
            val primary = Color(0xFF007AFF)
            val primaryForeground = Color(0xFFFFFFFF)
            val secondary = Color(0xFF5856D6)
            val accent = Color(0xFF5AC8FA)
            
            val success = Color(0xFF34C759)
            val warning = Color(0xFFFF9500)
            val danger = Color(0xFFFF3B30)
            val info = Color(0xFF007AFF)
        }
        
        object Dark {
            val background = Color(0xFF000000)
            val surfacePrimary = Color(0xFF1C1C1E)
            val surfaceSecondary = Color(0xFF2C2C2E)
            val surfaceTertiary = Color(0xFF3A3A3C)
            val textPrimary = Color(0xFFFFFFFF)
            val textSecondary = Color(0x99EBEBF5)
            val border = Color(0xFF38383A)
            
            val primary = Color(0xFF0A84FF)
            val primaryForeground = Color(0xFFFFFFFF)
            val secondary = Color(0xFF5E5CE6)
            val accent = Color(0xFF64D2FF)
            
            val success = Color(0xFF30D158)
            val warning = Color(0xFFFF9F0A)
            val danger = Color(0xFFFF453A)
            val info = Color(0xFF0A84FF)
        }
    }
    
    object Spacing {
        val s0 = 0.dp
        val s1 = 4.dp
        val s2 = 8.dp
        val s3 = 12.dp
        val s4 = 16.dp
        val s5 = 20.dp
        val s6 = 24.dp
        val s8 = 32.dp
        val s10 = 40.dp
        val s12 = 48.dp
        val s16 = 64.dp
    }
    
    object Typography {
        val display = TypographySpec(size = 40.sp, weight = FontWeight.ExtraBold, letterSpacing = (-0.04).sp)
        val h1 = TypographySpec(size = 28.sp, weight = FontWeight.ExtraBold, letterSpacing = (-0.02).sp)
        val h2 = TypographySpec(size = 22.sp, weight = FontWeight.Bold, letterSpacing = (-0.015).sp)
        val h3 = TypographySpec(size = 20.sp, weight = FontWeight.SemiBold, letterSpacing = (-0.01).sp)
        val body = TypographySpec(size = 17.sp, weight = FontWeight.Normal, letterSpacing = (-0.022).sp)
        val caption = TypographySpec(size = 13.sp, weight = FontWeight.Normal, letterSpacing = (-0.008).sp)
        val label = TypographySpec(size = 13.sp, weight = FontWeight.SemiBold, letterSpacing = 0.06.sp)
    }
    
    object Radius {
        val sm = 8.dp
        val base = 12.dp
        val lg = 16.dp
        val xl = 24.dp
        val xxl = 32.dp
        val full = 9999.dp
    }
}

data class TypographySpec(
    val size: androidx.compose.ui.unit.TextUnit,
    val weight: FontWeight,
    val letterSpacing: androidx.compose.ui.unit.TextUnit
)
