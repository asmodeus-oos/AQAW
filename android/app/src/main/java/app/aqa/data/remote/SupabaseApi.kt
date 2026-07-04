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

    @GET("rest/v1/profiles")
    suspend fun getProfile(
        @Header("apikey") apiKey: String,
        @Header("Authorization") token: String,
        @Query("id") id: String,
        @Query("select") select: String = "*"
    ): List<ProfileDto>

    @POST("rest/v1/profiles")
    suspend fun updateProfile(
        @Header("apikey") apiKey: String,
        @Header("Authorization") token: String,
        @Query("id") id: String,
        @Body request: ProfileUpdateDto
    )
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
    val sender_id: String? = null,
    val message: String,
    val message_hash: String? = null,
    val status: String,
    val category: String? = null,
    val is_read: Boolean,
    val created_at: String
)

@Serializable
data class ProfileDto(
    val id: String,
    val username: String,
    val display_name: String? = null,
    val bio: String? = null,
    val avatar_url: String? = null,
    val theme_preferences: kotlinx.serialization.json.JsonObject? = null
)

@Serializable
data class ProfileUpdateDto(
    val display_name: String? = null,
    val bio: String? = null,
    val avatar_url: String? = null
)
