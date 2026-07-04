package app.aqa.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import app.aqa.data.local.QuestionEntity
import app.aqa.data.repository.QuestionRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

import app.aqa.data.local.SessionManager
import kotlinx.coroutines.flow.firstOrNull

@HiltViewModel
class InboxViewModel @Inject constructor(
    private val repository: QuestionRepository,
    private val sessionManager: SessionManager
) : ViewModel() {

    val questions: StateFlow<List<QuestionEntity>> = repository.questions
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun refresh(apiKey: String? = null, fallbackToken: String? = null) {
        viewModelScope.launch {
            try {
                val token = sessionManager.accessTokenFlow.firstOrNull() ?: fallbackToken
                if (token != null) {
                    repository.refreshQuestions(
                        token = token
                    )
                }
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
}
