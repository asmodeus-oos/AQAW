package app.aqa.data.repository

import app.aqa.data.local.QuestionDao
import app.aqa.data.local.QuestionEntity
import app.aqa.data.remote.SupabaseApi
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

import app.aqa.util.Config

class QuestionRepository @Inject constructor(
    private val api: SupabaseApi,
    private val dao: QuestionDao
) {
    val questions: Flow<List<QuestionEntity>> = dao.getAllQuestions()

    suspend fun refreshQuestions(
        apiKey: String = Config.SUPABASE_ANON_KEY,
        token: String = Config.SUPABASE_ANON_KEY
    ) {
        val remoteQuestions = api.getQuestions(apiKey, "Bearer $token")
        val entities = remoteQuestions.map {
            QuestionEntity(
                id = it.id,
                receiverId = it.receiver_id,
                message = it.message,
                isRead = it.is_read,
                status = it.status,
                category = it.category,
                createdAt = it.created_at
            )
        }
        dao.insertQuestions(entities)
    }
}
