package app.aqa.data.remote

import kotlinx.serialization.Serializable
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.Query

interface SupabaseApi {
    @GET("rest/v1/questions")
    suspend fun getQuestions(
        @Header("apikey") apiKey: String,
        @Header("Authorization") token: String,
        @Query("select") select: String = "*"
    ): List<QuestionDto>

    @POST("auth/v1/signup")
    suspend fun signUp(
        @Header("apikey") apiKey: String,
        @Body request: AuthRequest
    ): AuthResponse

    @POST("auth/v1/token?grant_type=password")
    suspend fun signIn(
        @Header("apikey") apiKey: String,
        @Body request: AuthRequest
    ): AuthResponse
}

@Serializable
data class AuthRequest(
    val email: String,
    val password: String
)

@Serializable
data class AuthResponse(
    val access_token: String,
    val token_type: String,
    val expires_in: Int,
    val refresh_token: String,
    val user: SupabaseUser
)

@Serializable
data class SupabaseUser(
    val id: String,
    val email: String
)

@Serializable
data class QuestionDto(
    val id: String,
    val receiver_id: String,
    val message: String,
    val is_read: Boolean,
    val status: String,
    val category: String? = null,
    val created_at: String
)
