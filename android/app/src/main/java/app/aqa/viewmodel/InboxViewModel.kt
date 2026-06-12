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

@HiltViewModel
class InboxViewModel @Inject constructor(
    private val repository: QuestionRepository
) : ViewModel() {

    val questions: StateFlow<List<QuestionEntity>> = repository.questions
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun refresh(apiKey: String? = null, token: String? = null) {
        viewModelScope.launch {
            try {
                if (apiKey != null && token != null) {
                    repository.refreshQuestions(apiKey, token)
                } else {
                    repository.refreshQuestions()
                }
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
}
