package app.aqa.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable

import app.aqa.ui.screens.auth.LoginScreen
import app.aqa.ui.screens.auth.RegisterScreen
import app.aqa.ui.screens.dashboard.DashboardScreen

@Composable
fun AQANavGraph(
    navController: NavHostController,
    modifier: Modifier = Modifier,
    startDestination: String = Screen.Login.route
) {
    NavHost(
        navController = navController,
        startDestination = startDestination,
        modifier = modifier
    ) {
        composable(Screen.Login.route) {
            LoginScreen(navController = navController)
        }
        composable(Screen.Register.route) {
            RegisterScreen(navController = navController)
        }
        composable(Screen.Main.route) {
            DashboardScreen(mainNavController = navController)
        }
        composable(Screen.Settings.route) {
            app.aqa.ui.screens.settings.SettingsScreen(navController = navController)
        }
    }
}
