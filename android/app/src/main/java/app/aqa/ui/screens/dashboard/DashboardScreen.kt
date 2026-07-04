package app.aqa.ui.screens.dashboard

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.navigation.NavController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import app.aqa.ui.components.AQAButton
import app.aqa.ui.components.AQACard
import app.aqa.ui.navigation.BottomNavItem
import app.aqa.ui.navigation.Screen
import app.aqa.ui.theme.AQATokens

@Composable
fun DashboardScreen(
    mainNavController: NavController
) {
    val bottomNavController = rememberNavController()

    Scaffold(
        bottomBar = {
            NavigationBar(
                containerColor = AQATokens.Colors.Light.surfacePrimary,
                contentColor = AQATokens.Colors.Light.textPrimary
            ) {
                val navBackStackEntry by bottomNavController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route

                val items = listOf(
                    BottomNavItem.Home,
                    BottomNavItem.Inbox,
                    BottomNavItem.Profile
                )
                
                val icons = listOf(
                    Icons.Default.Home,
                    Icons.Default.MailOutline,
                    Icons.Default.Person
                )

                items.forEachIndexed { index, item ->
                    NavigationBarItem(
                        selected = currentRoute == item.route,
                        onClick = {
                            bottomNavController.navigate(item.route) {
                                popUpTo(bottomNavController.graph.startDestinationId) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { 
                            Icon(
                                imageVector = icons[index],
                                contentDescription = item.label
                            )
                        },
                        label = { Text(item.label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = AQATokens.Colors.Light.primary,
                            selectedTextColor = AQATokens.Colors.Light.primary,
                            unselectedIconColor = AQATokens.Colors.Light.textSecondary,
                            unselectedTextColor = AQATokens.Colors.Light.textSecondary,
                            indicatorColor = AQATokens.Colors.Light.primary.copy(alpha = 0.1f)
                        )
                    )
                }
            }
        },
        containerColor = AQATokens.Colors.Light.background
    ) { paddingValues ->
        NavHost(
            navController = bottomNavController,
            startDestination = BottomNavItem.Home.route,
            modifier = Modifier.padding(paddingValues)
        ) {
            composable(BottomNavItem.Home.route) {
                val context = androidx.compose.ui.platform.LocalContext.current
                Column(
                    modifier = Modifier.fillMaxSize().padding(AQATokens.Spacing.s6),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(
                        "Your Link is Ready!", 
                        fontSize = AQATokens.Typography.h2.size,
                        fontWeight = AQATokens.Typography.h2.weight,
                        color = AQATokens.Colors.Light.textPrimary
                    )
                    Spacer(modifier = Modifier.height(AQATokens.Spacing.s4))
                    
                    AQACard(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "aqa.app/ask/you", 
                                fontSize = AQATokens.Typography.body.size,
                                fontWeight = AQATokens.Typography.body.weight,
                                color = AQATokens.Colors.Light.primary
                            )
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(AQATokens.Spacing.s6))
                    
                    AQAButton(
                        text = "Share Link",
                        onClick = {
                            val sendIntent = android.content.Intent().apply {
                                action = android.content.Intent.ACTION_SEND
                                putExtra(android.content.Intent.EXTRA_TEXT, "Ask me anything on AQA! https://aqa.app/ask/you")
                                type = "text/plain"
                            }
                            val shareIntent = android.content.Intent.createChooser(sendIntent, null)
                            context.startActivity(shareIntent)
                        }
                    )
                }
            }
            composable(BottomNavItem.Inbox.route) {
                val inboxViewModel: app.aqa.viewmodel.InboxViewModel = androidx.hilt.navigation.compose.hiltViewModel()
                app.aqa.ui.screens.inbox.InboxScreen(viewModel = inboxViewModel)
            }
            composable(BottomNavItem.Profile.route) {
                app.aqa.ui.screens.profile.ProfileScreen(navController = mainNavController)
            }
        }
    }
}
