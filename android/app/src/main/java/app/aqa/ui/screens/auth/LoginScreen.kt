package app.aqa.ui.screens.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import app.aqa.ui.components.AQAButton
import app.aqa.ui.components.AQACard
import app.aqa.ui.components.AQAInput
import app.aqa.ui.navigation.Screen
import app.aqa.ui.theme.AQATokens
import app.aqa.viewmodel.AuthState
import app.aqa.viewmodel.AuthViewModel

@Composable
fun LoginScreen(
    navController: NavController,
    viewModel: AuthViewModel = hiltViewModel()
) {
    val authState by viewModel.authState.collectAsState()

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    LaunchedEffect(authState) {
        if (authState is AuthState.Success) {
            navController.navigate(Screen.Main.route) {
                popUpTo(Screen.Login.route) { inclusive = true }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AQATokens.Colors.Light.background)
            .padding(AQATokens.Spacing.s6),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        AQACard(modifier = Modifier.fillMaxWidth()) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Text(
                    text = "Welcome Back",
                    fontSize = AQATokens.Typography.h1.size,
                    fontWeight = AQATokens.Typography.h1.weight,
                    letterSpacing = AQATokens.Typography.h1.letterSpacing,
                    color = AQATokens.Colors.Light.textPrimary
                )
                Spacer(modifier = Modifier.height(AQATokens.Spacing.s2))
                Text(
                    text = "Log in to view your anonymous messages.",
                    fontSize = AQATokens.Typography.body.size,
                    color = AQATokens.Colors.Light.textSecondary
                )
                Spacer(modifier = Modifier.height(AQATokens.Spacing.s8))

                AQAInput(
                    value = email,
                    onValueChange = { email = it },
                    label = "Email",
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(AQATokens.Spacing.s4))

                AQAInput(
                    value = password,
                    onValueChange = { password = it },
                    label = "Password",
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth()
                )

                if (authState is AuthState.Error) {
                    Spacer(modifier = Modifier.height(AQATokens.Spacing.s4))
                    Text(
                        text = (authState as AuthState.Error).message,
                        color = AQATokens.Colors.Light.danger,
                        fontSize = AQATokens.Typography.caption.size
                    )
                }

                Spacer(modifier = Modifier.height(AQATokens.Spacing.s8))

                AQAButton(
                    text = "Log In",
                    onClick = { viewModel.signIn(email, password) },
                    isLoading = authState is AuthState.Loading,
                    enabled = email.isNotBlank() && password.isNotBlank()
                )

                Spacer(modifier = Modifier.height(AQATokens.Spacing.s6))

                TextButton(onClick = { navController.navigate(Screen.Register.route) }) {
                    Text("Don't have an account? Sign Up", color = AQATokens.Colors.Light.primary)
                }
            }
        }
    }
}
