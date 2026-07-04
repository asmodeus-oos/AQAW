package app.aqa.ui.navigation

sealed class Screen(val route: String) {
    object Login : Screen("login")
    object Register : Screen("register")
    object Main : Screen("main")
    object Inbox : Screen("inbox")
    object Profile : Screen("profile")
    object Settings : Screen("settings")
}

sealed class BottomNavItem(
    val route: String,
    val iconUnselected: Int, // Placeholder for icon resources
    val iconSelected: Int,
    val label: String
) {
    object Home : BottomNavItem(Screen.Main.route, 0, 0, "Home")
    object Inbox : BottomNavItem(Screen.Inbox.route, 0, 0, "Inbox")
    object Profile : BottomNavItem(Screen.Profile.route, 0, 0, "Profile")
}
