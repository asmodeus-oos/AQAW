package app.aqa.data.remote

import kotlinx.serialization.Serializable
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.Query

interface SupabaseApi {
    @GET("rest/v1/questions")
    suspend fun getQuestions(
        @Header("apikey") apiKey: String,
        @Header("Authorization") token: String,
        @Query("select") select: String = "*"
    ): List<QuestionDto>
}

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
