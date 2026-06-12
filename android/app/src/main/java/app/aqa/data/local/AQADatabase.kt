package app.aqa.data.local

import androidx.room.Database
import androidx.room.RoomDatabase

@Database(entities = [QuestionEntity::class], version = 1)
abstract class AQADatabase : RoomDatabase() {
    abstract fun questionDao(): QuestionDao
}
