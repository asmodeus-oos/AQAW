package app.aqa.di

import android.content.Context
import androidx.room.Room
import app.aqa.data.local.AQADatabase
import app.aqa.data.local.QuestionDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): AQADatabase {
        return Room.databaseBuilder(
            context,
            AQADatabase::class.java,
            "aqa_db"
        ).build()
    }

    @Provides
    fun provideQuestionDao(db: AQADatabase): QuestionDao {
        return db.questionDao()
    }
}
