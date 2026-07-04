package app.aqa.data.repository

import app.aqa.data.local.SessionManager
import app.aqa.data.remote.AuthRequest
import app.aqa.data.remote.SupabaseApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.firstOrNull
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val api: SupabaseApi,
    private val sessionManager: SessionManager
) {
    private val apiKey = "YOUR_SUPABASE_ANON_KEY" // In a real app this should come from BuildConfig

    val accessTokenFlow: Flow<String?> = sessionManager.accessTokenFlow
    
    suspend fun getAccessToken(): String? = accessTokenFlow.firstOrNull()

    suspend fun signIn(email: String, password: String): Result<Unit> {
        return try {
            val response = api.signIn(apiKey, AuthRequest(email, password))
            sessionManager.saveSession(
                response.access_token,
                response.refresh_token,
                response.user.id
            )
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signUp(email: String, password: String): Result<Unit> {
        return try {
            val response = api.signUp(apiKey, AuthRequest(email, password))
            sessionManager.saveSession(
                response.access_token,
                response.refresh_token,
                response.user.id
            )
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun signOut() {
        sessionManager.clearSession()
    }
}
