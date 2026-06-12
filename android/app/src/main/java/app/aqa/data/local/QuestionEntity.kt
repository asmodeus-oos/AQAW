package app.aqa.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "questions")
data class QuestionEntity(
    @PrimaryKey val id: String,
    val receiverId: String,
    val message: String,
    val isRead: Boolean,
    val status: String,
    val category: String?,
    val createdAt: String
)
