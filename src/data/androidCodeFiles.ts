import { AndroidFileSpec, IntentOption, UserProfile } from '../types/sambandh';

export const ALL_INTENTS: IntentOption[] = ['Marriage', 'Dating', 'Casual', 'Friendship'];

export const createInitialProfile = (): UserProfile => ({
  displayName: 'Hello',
  age: 26,
  location: 'Vijayawada, Andhra Pradesh',
  education: 'Diploma',
  profession: 'Software Engineer',
  heightCm: null,
  intents: ['Marriage', 'Dating'],
  isVerified: false,
  consentAccepted: false,
  trustScore: 86,
  trustGrade: 'A',
  recoveryNote: 'Honesty heals: +1 point per 30 clean days',
  signals: [
    {
      id: 'consistency',
      label: 'Consistency',
      status: 'Consistent — 92 days clean',
      detail: 'Steady profile facts and regular check-ins without sudden edits.',
    },
    {
      id: 'parallelism',
      label: 'Parallelism',
      status: 'Focused — 1 active conversation',
      detail: 'Intentional pacing without mass-messaging multiple matches.',
    },
    {
      id: 'pressure',
      label: 'Pressure',
      status: 'Respectful — 0 flagged behaviors',
      detail: 'No unsolicited escalation or urgency tactics reported.',
    },
    {
      id: 'follow_through',
      label: 'Follow-through',
      status: 'Reliable — 100% commitments kept',
      detail: 'Responds within expected windows and honors scheduled calls.',
    },
  ],
});

export const ANDROID_FILES: AndroidFileSpec[] = [
  {
    id: 'sample_data',
    name: 'SampleData.kt',
    path: 'app/src/main/java/com/example/sambandhdemo/SampleData.kt',
    language: 'kotlin',
    category: 'Kotlin',
    summary: 'In-memory user profile, Lakshan Book trust score signals, and active UI state holder.',
    content: `package com.example.sambandhdemo

enum class TrustUiState {
    PENDING,
    LOADING,
    ERROR,
    LOADED
}

data class TrustSignal(
    val title: String,
    val status: String,
    val detail: String
)

data class UserProfile(
    var displayName: String = "Hello",
    val age: Int = 26,
    val location: String = "Vijayawada, Andhra Pradesh",
    val education: String = "Diploma",
    val profession: String = "Software Engineer",
    var heightCm: Int? = null,
    var intents: MutableList<String> = mutableListOf("Marriage", "Dating"),
    var isVerified: Boolean = false,
    var consentChecked: Boolean = false,
    var trustScore: Int = 86,
    var trustGrade: String = "A"
)

object SampleData {
    val currentUser = UserProfile()

    // Default test account starts in Pending / Empty state
    var uiState: TrustUiState = TrustUiState.PENDING

    val availableIntents = listOf("Marriage", "Dating", "Casual", "Friendship")

    val trustSignals = listOf(
        TrustSignal(
            title = "Consistency",
            status = "Consistent — 92 days clean",
            detail = "Steady profile details with zero abrupt identity changes."
        ),
        TrustSignal(
            title = "Parallelism",
            status = "Focused — 1 active conversation",
            detail = "Thoughtful engagement without parallel mass-messaging."
        ),
        TrustSignal(
            title = "Pressure",
            status = "Respectful — 0 flagged behaviors",
            detail = "Healthy pacing with zero coercion or rush reports."
        ),
        TrustSignal(
            title = "Follow-through",
            status = "Reliable — 100% commitments kept",
            detail = "Honors reply windows and planned introductions."
        )
    )

    fun completeVerification(name: String, heightCm: Int, selectedIntents: List<String>) {
        currentUser.displayName = name.trim()
        currentUser.heightCm = heightCm
        currentUser.intents = selectedIntents.toMutableList()
        currentUser.isVerified = true
        currentUser.consentChecked = true
        currentUser.trustScore = 86
        currentUser.trustGrade = "A"
        uiState = TrustUiState.LOADED
    }

    fun resetDemo() {
        currentUser.displayName = "Hello"
        currentUser.heightCm = null
        currentUser.intents = mutableListOf("Marriage", "Dating")
        currentUser.isVerified = false
        currentUser.consentChecked = false
        uiState = TrustUiState.PENDING
    }
}
`,
  },
  {
    id: 'profile_activity',
    name: 'ProfileActivity.kt',
    path: 'app/src/main/java/com/example/sambandhdemo/ProfileActivity.kt',
    language: 'kotlin',
    category: 'Kotlin',
    summary: 'Screen 1 logic: binds cleaned profile card, 4-state trust card, navigation, and reviewer switcher.',
    content: `package com.example.sambandhdemo

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.example.sambandhdemo.databinding.ActivityProfileBinding

class ProfileActivity : AppCompatActivity() {

    private lateinit var binding: ActivityProfileBinding
    private val handler = Handler(Looper.getMainLooper())

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupNavigation()
        setupReviewerDemoSwitch()
    }

    override fun onResume() {
        super.onResume()
        renderProfile()
        renderTrustState()
        syncReviewerChips()
    }

    private fun setupNavigation() {
        binding.rowViewScoreDetails.setOnClickListener {
            startActivity(Intent(this, ScoreDetailsActivity::class.java))
        }

        binding.rowEditProfile.setOnClickListener {
            startActivity(Intent(this, CompleteProfileActivity::class.java))
        }

        binding.btnCompleteVerification.setOnClickListener {
            startActivity(Intent(this, CompleteProfileActivity::class.java))
        }

        binding.tvHeightValue.setOnClickListener {
            if (SampleData.currentUser.heightCm == null) {
                startActivity(Intent(this, CompleteProfileActivity::class.java))
            }
        }

        binding.btnRetryScore.setOnClickListener {
            SampleData.uiState = TrustUiState.LOADING
            renderTrustState()
            syncReviewerChips()
            handler.postDelayed({
                SampleData.uiState = if (SampleData.currentUser.isVerified) {
                    TrustUiState.LOADED
                } else {
                    TrustUiState.PENDING
                }
                renderTrustState()
                syncReviewerChips()
            }, 900L)
        }
    }

    private fun setupReviewerDemoSwitch() {
        binding.chipStatePending.setOnClickListener {
            SampleData.uiState = TrustUiState.PENDING
            renderTrustState()
        }
        binding.chipStateLoading.setOnClickListener {
            SampleData.uiState = TrustUiState.LOADING
            renderTrustState()
        }
        binding.chipStateError.setOnClickListener {
            SampleData.uiState = TrustUiState.ERROR
            renderTrustState()
        }
        binding.chipStateLoaded.setOnClickListener {
            SampleData.uiState = TrustUiState.LOADED
            renderTrustState()
        }
    }

    private fun syncReviewerChips() {
        when (SampleData.uiState) {
            TrustUiState.PENDING -> binding.chipGroupDemoStates.check(R.id.chipStatePending)
            TrustUiState.LOADING -> binding.chipGroupDemoStates.check(R.id.chipStateLoading)
            TrustUiState.ERROR -> binding.chipGroupDemoStates.check(R.id.chipStateError)
            TrustUiState.LOADED -> binding.chipGroupDemoStates.check(R.id.chipStateLoaded)
        }
    }

    private fun renderProfile() {
        val user = SampleData.currentUser
        binding.tvAvatarInitial.text = user.displayName.firstOrNull()?.uppercase() ?: "S"
        binding.tvNameAge.text = getString(R.string.name_age_format, user.displayName, user.age)
        binding.tvLocation.text = user.location
        binding.tvEducation.text = user.education
        binding.tvProfession.text = user.profession

        if (user.heightCm != null) {
            binding.tvHeightValue.text = getString(R.string.height_cm_format, user.heightCm)
            binding.tvHeightValue.setTextColor(getColor(R.color.text_primary))
        } else {
            binding.tvHeightValue.text = getString(R.string.add_height_hint)
            binding.tvHeightValue.setTextColor(getColor(R.color.brand_rose))
        }

        binding.tvJourneySummary.text = if (user.intents.isEmpty()) {
            getString(R.string.journey_empty_hint)
        } else {
            user.intents.joinToString(" · ")
        }
    }

    private fun renderTrustState() {
        binding.statePendingContainer.visibility = View.GONE
        binding.stateLoadingContainer.visibility = View.GONE
        binding.stateErrorContainer.visibility = View.GONE
        binding.stateLoadedContainer.visibility = View.GONE

        when (SampleData.uiState) {
            TrustUiState.PENDING -> {
                binding.statePendingContainer.visibility = View.VISIBLE
            }
            TrustUiState.LOADING -> {
                binding.stateLoadingContainer.visibility = View.VISIBLE
            }
            TrustUiState.ERROR -> {
                binding.stateErrorContainer.visibility = View.VISIBLE
            }
            TrustUiState.LOADED -> {
                binding.stateLoadedContainer.visibility = View.VISIBLE
                val user = SampleData.currentUser
                binding.tvLoadedScore.text = getString(
                    R.string.score_headline_format,
                    user.trustScore,
                    user.trustGrade
                )
            }
        }
    }
}
`,
  },
  {
    id: 'score_details_activity',
    name: 'ScoreDetailsActivity.kt',
    path: 'app/src/main/java/com/example/sambandhdemo/ScoreDetailsActivity.kt',
    language: 'kotlin',
    category: 'Kotlin',
    summary: 'Screen 2 logic: displays state-driven Lakshan Book breakdown, 4 trust signals, and privacy note.',
    content: `package com.example.sambandhdemo

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.example.sambandhdemo.databinding.ActivityScoreDetailsBinding

class ScoreDetailsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityScoreDetailsBinding
    private val handler = Handler(Looper.getMainLooper())

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityScoreDetailsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener {
            finish()
        }

        binding.btnStartVerification.setOnClickListener {
            startActivity(Intent(this, CompleteProfileActivity::class.java))
        }

        binding.btnRetryDetails.setOnClickListener {
            SampleData.uiState = TrustUiState.LOADING
            renderDetailsState()
            handler.postDelayed({
                SampleData.uiState = TrustUiState.LOADED
                renderDetailsState()
            }, 900L)
        }
    }

    override fun onResume() {
        super.onResume()
        renderDetailsState()
    }

    private fun renderDetailsState() {
        binding.detailsPendingContainer.visibility = View.GONE
        binding.detailsLoadingContainer.visibility = View.GONE
        binding.detailsErrorContainer.visibility = View.GONE
        binding.detailsLoadedContainer.visibility = View.GONE

        when (SampleData.uiState) {
            TrustUiState.PENDING -> {
                binding.detailsPendingContainer.visibility = View.VISIBLE
            }
            TrustUiState.LOADING -> {
                binding.detailsLoadingContainer.visibility = View.VISIBLE
            }
            TrustUiState.ERROR -> {
                binding.detailsErrorContainer.visibility = View.VISIBLE
            }
            TrustUiState.LOADED -> {
                binding.detailsLoadedContainer.visibility = View.VISIBLE
                val user = SampleData.currentUser
                binding.tvDetailsScoreHeader.text = getString(
                    R.string.score_headline_format,
                    user.trustScore,
                    user.trustGrade
                )
                val signals = SampleData.trustSignals
                binding.tvSignal1Title.text = signals[0].title
                binding.tvSignal1Status.text = signals[0].status
                binding.tvSignal2Title.text = signals[1].title
                binding.tvSignal2Status.text = signals[1].status
                binding.tvSignal3Title.text = signals[2].title
                binding.tvSignal3Status.text = signals[2].status
                binding.tvSignal4Title.text = signals[3].title
                binding.tvSignal4Status.text = signals[3].status
            }
        }
    }
}
`,
  },
  {
    id: 'complete_profile_activity',
    name: 'CompleteProfileActivity.kt',
    path: 'app/src/main/java/com/example/sambandhdemo/CompleteProfileActivity.kt',
    language: 'kotlin',
    category: 'Kotlin',
    summary: 'Screen 3 logic: live TextInputLayout validation, up-to-2 intent rule, consent check, and simulated save.',
    content: `package com.example.sambandhdemo

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import androidx.core.widget.doAfterTextChanged
import com.example.sambandhdemo.databinding.ActivityCompleteProfileBinding
import com.google.android.material.chip.Chip

class CompleteProfileActivity : AppCompatActivity() {

    private lateinit var binding: ActivityCompleteProfileBinding
    private val handler = Handler(Looper.getMainLooper())
    private var isSubmitting = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityCompleteProfileBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnBack.setOnClickListener {
            if (!isSubmitting) finish()
        }

        prefillExistingValues()
        setupLiveValidation()
        setupIntentChips()

        binding.btnSubmitVerification.setOnClickListener {
            if (!isSubmitting && validateForm()) {
                submitWithSimulatedDelay()
            }
        }
    }

    private fun prefillExistingValues() {
        val user = SampleData.currentUser
        binding.etDisplayName.setText(user.displayName)
        user.heightCm?.let { binding.etHeightCm.setText(it.toString()) }
        binding.cbConsent.isChecked = user.consentChecked

        val chipMap = mapOf(
            "Marriage" to binding.chipIntentMarriage,
            "Dating" to binding.chipIntentDating,
            "Casual" to binding.chipIntentCasual,
            "Friendship" to binding.chipIntentFriendship
        )
        chipMap.forEach { (label, chip) ->
            chip.isChecked = user.intents.contains(label)
        }
    }

    private fun setupLiveValidation() {
        binding.etDisplayName.doAfterTextChanged {
            validateDisplayName()
        }
        binding.etHeightCm.doAfterTextChanged {
            validateHeight()
        }
        binding.cbConsent.setOnCheckedChangeListener { _, isChecked ->
            if (isChecked) {
                binding.tvConsentError.visibility = View.GONE
            }
        }
    }

    private fun setupIntentChips() {
        val allChips = listOf(
            binding.chipIntentMarriage,
            binding.chipIntentDating,
            binding.chipIntentCasual,
            binding.chipIntentFriendship
        )

        allChips.forEach { chip ->
            chip.setOnCheckedChangeListener { buttonView, isChecked ->
                val checkedCount = allChips.count { it.isChecked }
                if (isChecked && checkedCount > 2) {
                    (buttonView as Chip).isChecked = false
                    binding.tvIntentError.text = getString(R.string.error_intent_max_two)
                    binding.tvIntentError.visibility = View.VISIBLE
                } else if (checkedCount in 1..2) {
                    binding.tvIntentError.visibility = View.GONE
                }
            }
        }
    }

    private fun validateDisplayName(): Boolean {
        val value = binding.etDisplayName.text?.toString()?.trim().orEmpty()
        return if (value.isEmpty()) {
            binding.tilDisplayName.error = getString(R.string.error_name_required)
            false
        } else {
            binding.tilDisplayName.error = null
            true
        }
    }

    private fun validateHeight(): Boolean {
        val raw = binding.etHeightCm.text?.toString()?.trim().orEmpty()
        val height = raw.toIntOrNull()
        return when {
            raw.isEmpty() -> {
                binding.tilHeightCm.error = getString(R.string.error_height_required)
                false
            }
            height == null || height < 120 || height > 230 -> {
                binding.tilHeightCm.error = getString(R.string.error_height_range)
                false
            }
            else -> {
                binding.tilHeightCm.error = null
                true
            }
        }
    }

    private fun selectedIntents(): List<String> {
        val result = mutableListOf<String>()
        if (binding.chipIntentMarriage.isChecked) result.add("Marriage")
        if (binding.chipIntentDating.isChecked) result.add("Dating")
        if (binding.chipIntentCasual.isChecked) result.add("Casual")
        if (binding.chipIntentFriendship.isChecked) result.add("Friendship")
        return result
    }

    private fun validateForm(): Boolean {
        val nameValid = validateDisplayName()
        val heightValid = validateHeight()

        val intents = selectedIntents()
        val intentsValid = if (intents.isEmpty()) {
            binding.tvIntentError.text = getString(R.string.error_intent_min_one)
            binding.tvIntentError.visibility = View.VISIBLE
            false
        } else {
            binding.tvIntentError.visibility = View.GONE
            true
        }

        val consentValid = if (!binding.cbConsent.isChecked) {
            binding.tvConsentError.visibility = View.VISIBLE
            false
        } else {
            binding.tvConsentError.visibility = View.GONE
            true
        }

        return nameValid && heightValid && intentsValid && consentValid
    }

    private fun submitWithSimulatedDelay() {
        isSubmitting = true
        binding.btnSubmitVerification.isEnabled = false
        binding.btnSubmitVerification.text = getString(R.string.saving_label)
        binding.progressSaving.visibility = View.VISIBLE

        val name = binding.etDisplayName.text?.toString()?.trim().orEmpty()
        val height = binding.etHeightCm.text?.toString()?.trim()?.toInt() ?: 170
        val intents = selectedIntents()

        handler.postDelayed({
            SampleData.completeVerification(name, height, intents)
            isSubmitting = false
            finish()
        }, 1200L)
    }
}
`,
  },
  {
    id: 'activity_profile_xml',
    name: 'activity_profile.xml',
    path: 'app/src/main/res/layout/activity_profile.xml',
    language: 'xml',
    category: 'XML Layouts',
    summary: 'Screen 1 XML layout with ConstraintLayout, ScrollView, cleaned Profile card, 4-state Trust card, and Reviewer Switch.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/cream_bg"
    android:fillViewport="true">

    <androidx.constraintlayout.widget.ConstraintLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:padding="20dp">

        <!-- Top Bar -->
        <TextView
            android:id="@+id/tvScreenTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:text="@string/profile_title"
            android:textColor="@color/brand_green"
            android:textSize="26sp"
            android:textStyle="bold"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

        <TextView
            android:id="@+id/tvScreenSubtitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="@string/profile_subtitle"
            android:textColor="@color/text_secondary"
            android:textSize="14sp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/tvScreenTitle" />

        <!-- Cleaned Profile Card -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardProfile"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            app:cardBackgroundColor="@color/card_surface"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/hairline_border"
            app:strokeWidth="1dp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/tvScreenSubtitle">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="18dp">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:gravity="center_vertical"
                    android:orientation="horizontal">

                    <TextView
                        android:id="@+id/tvAvatarInitial"
                        android:layout_width="56dp"
                        android:layout_height="56dp"
                        android:background="@drawable/bg_avatar_circle"
                        android:gravity="center"
                        android:text="H"
                        android:textColor="@color/brand_green"
                        android:textSize="22sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_marginStart="14dp"
                        android:layout_weight="1"
                        android:orientation="vertical">

                        <TextView
                            android:id="@+id/tvNameAge"
                            android:layout_width="wrap_content"
                            android:layout_height="wrap_content"
                            android:text="Hello · 26"
                            android:textColor="@color/text_primary"
                            android:textSize="20sp"
                            android:textStyle="bold" />

                        <TextView
                            android:id="@+id/tvLocation"
                            android:layout_width="wrap_content"
                            android:layout_height="wrap_content"
                            android:layout_marginTop="2dp"
                            android:text="Vijayawada, Andhra Pradesh"
                            android:textColor="@color/text_secondary"
                            android:textSize="13sp" />
                    </LinearLayout>
                </LinearLayout>

                <View
                    android:layout_width="match_parent"
                    android:layout_height="1dp"
                    android:layout_marginVertical="14dp"
                    android:background="@color/hairline_border" />

                <!-- Education -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="horizontal"
                    android:paddingVertical="4dp">

                    <TextView
                        android:layout_width="100dp"
                        android:layout_height="wrap_content"
                        android:text="@string/label_education"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvEducation"
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="Diploma"
                        android:textColor="@color/text_primary"
                        android:textSize="14sp"
                        android:textStyle="bold" />
                </LinearLayout>

                <!-- Profession (shown once) -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="horizontal"
                    android:paddingVertical="4dp">

                    <TextView
                        android:layout_width="100dp"
                        android:layout_height="wrap_content"
                        android:text="@string/label_profession"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvProfession"
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="Software Engineer"
                        android:textColor="@color/text_primary"
                        android:textSize="14sp"
                        android:textStyle="bold" />
                </LinearLayout>

                <!-- Height (tappable hint when blank) -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="horizontal"
                    android:paddingVertical="4dp">

                    <TextView
                        android:layout_width="100dp"
                        android:layout_height="wrap_content"
                        android:text="@string/label_height"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvHeightValue"
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="@string/add_height_hint"
                        android:textColor="@color/brand_rose"
                        android:textSize="14sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Trust Score (Lakshan Book) Card -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardTrustScore"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardBackgroundColor="@color/card_surface"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/hairline_border"
            app:strokeWidth="1dp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/cardProfile">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="18dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/trust_card_kicker"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp"
                    android:textStyle="bold" />

                <!-- State 1: Pending / Empty -->
                <LinearLayout
                    android:id="@+id/statePendingContainer"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="vertical">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="@string/score_pending_title"
                        android:textColor="@color/text_primary"
                        android:textSize="18sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:text="@string/score_pending_desc"
                        android:textColor="@color/text_secondary"
                        android:textSize="14sp" />

                    <com.google.android.material.button.MaterialButton
                        android:id="@+id/btnCompleteVerification"
                        android:layout_width="match_parent"
                        android:layout_height="48dp"
                        android:layout_marginTop="14dp"
                        android:text="@string/btn_complete_verification"
                        app:backgroundTint="@color/brand_green"
                        app:cornerRadius="12dp" />
                </LinearLayout>

                <!-- State 2: Loading -->
                <LinearLayout
                    android:id="@+id/stateLoadingContainer"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="12dp"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:visibility="gone">

                    <ProgressBar
                        android:layout_width="24dp"
                        android:layout_height="24dp"
                        android:indeterminateTint="@color/brand_green" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginStart="12dp"
                        android:text="@string/score_loading_text"
                        android:textColor="@color/text_secondary"
                        android:textSize="14sp" />
                </LinearLayout>

                <!-- State 3: Error -->
                <LinearLayout
                    android:id="@+id/stateErrorContainer"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="vertical"
                    android:visibility="gone">

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:text="@string/score_error_text"
                        android:textColor="@color/error_red"
                        android:textSize="14sp" />

                    <com.google.android.material.button.MaterialButton
                        android:id="@+id/btnRetryScore"
                        style="@style/Widget.Material3.Button.OutlinedButton"
                        android:layout_width="wrap_content"
                        android:layout_height="44dp"
                        android:layout_marginTop="10dp"
                        android:text="@string/btn_retry"
                        app:cornerRadius="10dp"
                        app:strokeColor="@color/brand_rose" />
                </LinearLayout>

                <!-- State 4: Loaded -->
                <LinearLayout
                    android:id="@+id/stateLoadedContainer"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="10dp"
                    android:orientation="vertical"
                    android:visibility="gone">

                    <TextView
                        android:id="@+id/tvLoadedScore"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="86 / 100 · Grade A"
                        android:textColor="@color/brand_green"
                        android:textSize="22sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:background="@color/brand_green_light"
                        android:paddingHorizontal="10dp"
                        android:paddingVertical="4dp"
                        android:text="@string/identity_verified_label"
                        android:textColor="@color/brand_green"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Quick Actions & Journey Card -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/cardActions"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardBackgroundColor="@color/card_surface"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/hairline_border"
            app:strokeWidth="1dp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/cardTrustScore">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="6dp">

                <LinearLayout
                    android:id="@+id/rowViewScoreDetails"
                    android:layout_width="match_parent"
                    android:layout_height="52dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingHorizontal="12dp">

                    <TextView
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="@string/action_view_score_details"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="→"
                        android:textColor="@color/text_secondary"
                        android:textSize="16sp" />
                </LinearLayout>

                <View
                    android:layout_width="match_parent"
                    android:layout_height="1dp"
                    android:layout_marginHorizontal="12dp"
                    android:background="@color/hairline_border" />

                <LinearLayout
                    android:id="@+id/rowEditProfile"
                    android:layout_width="match_parent"
                    android:layout_height="52dp"
                    android:background="?attr/selectableItemBackground"
                    android:gravity="center_vertical"
                    android:orientation="horizontal"
                    android:paddingHorizontal="12dp">

                    <TextView
                        android:layout_width="0dp"
                        android:layout_height="wrap_content"
                        android:layout_weight="1"
                        android:text="@string/action_edit_verify"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="→"
                        android:textColor="@color/text_secondary"
                        android:textSize="16sp" />
                </LinearLayout>

                <View
                    android:layout_width="match_parent"
                    android:layout_height="1dp"
                    android:layout_marginHorizontal="12dp"
                    android:background="@color/hairline_border" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="vertical"
                    android:padding="12dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="@string/my_journey_label"
                        android:textColor="@color/text_secondary"
                        android:textSize="12sp" />

                    <TextView
                        android:id="@+id/tvJourneySummary"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:text="Marriage · Dating"
                        android:textColor="@color/brand_green"
                        android:textSize="14sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Reviewer Demo Switch -->
        <TextView
            android:id="@+id/tvReviewerLabel"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:text="@string/reviewer_switch_label"
            android:textColor="@color/text_secondary"
            android:textSize="12sp"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/cardActions" />

        <com.google.android.material.chip.ChipGroup
            android:id="@+id/chipGroupDemoStates"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            app:selectionRequired="true"
            app:singleSelection="true"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@id/tvReviewerLabel">

            <com.google.android.material.chip.Chip
                android:id="@+id/chipStatePending"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Pending" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipStateLoading"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Loading" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipStateError"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Error" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipStateLoaded"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Loaded" />
        </com.google.android.material.chip.ChipGroup>

    </androidx.constraintlayout.widget.ConstraintLayout>
</ScrollView>
`,
  },
  {
    id: 'activity_score_details_xml',
    name: 'activity_score_details.xml',
    path: 'app/src/main/res/layout/activity_score_details.xml',
    language: 'xml',
    category: 'XML Layouts',
    summary: 'Screen 2 XML layout with Back navigation, 4 state containers, signal rows, and privacy footer.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/cream_bg"
    android:fillViewport="true">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <!-- Top Bar -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBack"
                style="@style/Widget.Material3.Button.TextButton"
                android:layout_width="wrap_content"
                android:layout_height="44dp"
                android:minWidth="44dp"
                android:text="@string/btn_back"
                android:textColor="@color/brand_green" />

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:layout_weight="1"
                android:text="@string/score_details_title"
                android:textColor="@color/brand_green"
                android:textSize="20sp"
                android:textStyle="bold" />
        </LinearLayout>

        <!-- Pending / Empty State -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/detailsPendingContainer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:visibility="gone"
            app:cardBackgroundColor="@color/card_surface"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/hairline_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="20dp">

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="@string/details_pending_title"
                    android:textColor="@color/text_primary"
                    android:textSize="18sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:text="@string/details_pending_desc"
                    android:textColor="@color/text_secondary"
                    android:textSize="14sp" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnStartVerification"
                    android:layout_width="match_parent"
                    android:layout_height="48dp"
                    android:layout_marginTop="16dp"
                    android:text="@string/btn_start_verification"
                    app:backgroundTint="@color/brand_green"
                    app:cornerRadius="12dp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Loading State -->
        <LinearLayout
            android:id="@+id/detailsLoadingContainer"
            android:layout_width="match_parent"
            android:layout_height="220dp"
            android:gravity="center"
            android:orientation="vertical"
            android:visibility="gone">

            <ProgressBar
                android:layout_width="32dp"
                android:layout_height="32dp"
                android:indeterminateTint="@color/brand_green" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:text="@string/details_loading_text"
                android:textColor="@color/text_secondary"
                android:textSize="14sp" />
        </LinearLayout>

        <!-- Error State -->
        <com.google.android.material.card.MaterialCardView
            android:id="@+id/detailsErrorContainer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:visibility="gone"
            app:cardBackgroundColor="@color/card_surface"
            app:cardCornerRadius="18dp"
            app:cardElevation="0dp"
            app:strokeColor="@color/hairline_border"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="20dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="@string/score_error_text"
                    android:textColor="@color/error_red"
                    android:textSize="14sp" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnRetryDetails"
                    style="@style/Widget.Material3.Button.OutlinedButton"
                    android:layout_width="wrap_content"
                    android:layout_height="44dp"
                    android:layout_marginTop="12dp"
                    android:text="@string/btn_retry"
                    app:cornerRadius="10dp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Loaded State -->
        <LinearLayout
            android:id="@+id/detailsLoadedContainer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:orientation="vertical"
            android:visibility="gone">

            <com.google.android.material.card.MaterialCardView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                app:cardBackgroundColor="@color/card_surface"
                app:cardCornerRadius="18dp"
                app:cardElevation="0dp"
                app:strokeColor="@color/hairline_border"
                app:strokeWidth="1dp">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="vertical"
                    android:padding="20dp">

                    <TextView
                        android:id="@+id/tvDetailsScoreHeader"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="86 / 100 · Grade A"
                        android:textColor="@color/brand_green"
                        android:textSize="28sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:text="@string/recovery_progress_line"
                        android:textColor="@color/brand_rose"
                        android:textSize="13sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </com.google.android.material.card.MaterialCardView>

            <com.google.android.material.card.MaterialCardView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="16dp"
                app:cardBackgroundColor="@color/card_surface"
                app:cardCornerRadius="18dp"
                app:cardElevation="0dp"
                app:strokeColor="@color/hairline_border"
                app:strokeWidth="1dp">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:orientation="vertical"
                    android:padding="18dp">

                    <TextView
                        android:id="@+id/tvSignal1Title"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />
                    <TextView
                        android:id="@+id/tvSignal1Status"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginBottom="12dp"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvSignal2Title"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />
                    <TextView
                        android:id="@+id/tvSignal2Status"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginBottom="12dp"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvSignal3Title"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />
                    <TextView
                        android:id="@+id/tvSignal3Status"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginBottom="12dp"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />

                    <TextView
                        android:id="@+id/tvSignal4Title"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:textColor="@color/text_primary"
                        android:textSize="15sp"
                        android:textStyle="bold" />
                    <TextView
                        android:id="@+id/tvSignal4Status"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:textColor="@color/text_secondary"
                        android:textSize="13sp" />
                </LinearLayout>
            </com.google.android.material.card.MaterialCardView>

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="14dp"
                android:text="@string/privacy_note_text"
                android:textColor="@color/text_secondary"
                android:textSize="12sp" />
        </LinearLayout>

    </LinearLayout>
</ScrollView>
`,
  },
  {
    id: 'activity_complete_profile_xml',
    name: 'activity_complete_profile.xml',
    path: 'app/src/main/res/layout/activity_complete_profile.xml',
    language: 'xml',
    category: 'XML Layouts',
    summary: 'Screen 3 XML layout with TextInputLayout inline errors, 2-max intent ChipGroup, consent checkbox, and progress indicator.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/cream_bg"
    android:fillViewport="true">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <!-- Top Bar -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBack"
                style="@style/Widget.Material3.Button.TextButton"
                android:layout_width="wrap_content"
                android:layout_height="44dp"
                android:minWidth="44dp"
                android:text="@string/btn_back"
                android:textColor="@color/brand_green" />

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="8dp"
                android:layout_weight="1"
                android:text="@string/complete_profile_title"
                android:textColor="@color/brand_green"
                android:textSize="20sp"
                android:textStyle="bold" />
        </LinearLayout>

        <!-- Display Name -->
        <com.google.android.material.textfield.TextInputLayout
            android:id="@+id/tilDisplayName"
            style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:hint="@string/hint_display_name"
            app:errorEnabled="true">

            <com.google.android.material.textfield.TextInputEditText
                android:id="@+id/etDisplayName"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:inputType="textPersonName" />
        </com.google.android.material.textfield.TextInputLayout>

        <!-- Height (cm) -->
        <com.google.android.material.textfield.TextInputLayout
            android:id="@+id/tilHeightCm"
            style="@style/Widget.Material3.TextInputLayout.OutlinedBox"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="10dp"
            android:hint="@string/hint_height_cm"
            app:errorEnabled="true">

            <com.google.android.material.textfield.TextInputEditText
                android:id="@+id/etHeightCm"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:inputType="number"
                android:maxLength="3" />
        </com.google.android.material.textfield.TextInputLayout>

        <!-- Looking For (Intent Chips, max 2) -->
        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="@string/label_looking_for"
            android:textColor="@color/text_primary"
            android:textSize="14sp"
            android:textStyle="bold" />

        <com.google.android.material.chip.ChipGroup
            android:id="@+id/chipGroupIntents"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp">

            <com.google.android.material.chip.Chip
                android:id="@+id/chipIntentMarriage"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Marriage" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipIntentDating"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Dating" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipIntentCasual"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Casual" />

            <com.google.android.material.chip.Chip
                android:id="@+id/chipIntentFriendship"
                style="@style/Widget.Material3.Chip.Filter"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Friendship" />
        </com.google.android.material.chip.ChipGroup>

        <TextView
            android:id="@+id/tvIntentError"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:textColor="@color/error_red"
            android:textSize="12sp"
            android:visibility="gone" />

        <!-- Verification Consent Checkbox -->
        <com.google.android.material.checkbox.MaterialCheckBox
            android:id="@+id/cbConsent"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:text="@string/consent_checkbox_label"
            android:textColor="@color/text_primary" />

        <TextView
            android:id="@+id/tvConsentError"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="@string/error_consent_required"
            android:textColor="@color/error_red"
            android:textSize="12sp"
            android:visibility="gone" />

        <!-- Submit Button & Loading Progress -->
        <ProgressBar
            android:id="@+id/progressSaving"
            android:layout_width="28dp"
            android:layout_height="28dp"
            android:layout_gravity="center_horizontal"
            android:layout_marginTop="16dp"
            android:indeterminateTint="@color/brand_green"
            android:visibility="gone" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnSubmitVerification"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:layout_marginTop="16dp"
            android:text="@string/btn_save_simulate"
            app:backgroundTint="@color/brand_green"
            app:cornerRadius="12dp" />

    </LinearLayout>
</ScrollView>
`,
  },
  {
    id: 'colors_xml',
    name: 'colors.xml',
    path: 'app/src/main/res/values/colors.xml',
    language: 'xml',
    category: 'Values & Config',
    summary: 'Soft cream, dark green, and rose palette matching the Sambandh Setu web app.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="cream_bg">#FAF6F0</color>
    <color name="card_surface">#FFFDF9</color>
    <color name="surface_subtle">#F3ECE1</color>

    <color name="brand_green">#1E4638</color>
    <color name="brand_green_light">#E7F0EC</color>
    <color name="brand_rose">#B84A5B</color>
    <color name="brand_rose_soft">#F9EAEC</color>

    <color name="text_primary">#1F2421</color>
    <color name="text_secondary">#5F5B54</color>
    <color name="hairline_border">#E5DDD0</color>

    <color name="error_red">#B91C1C</color>
    <color name="warning_amber">#B45309</color>
</resources>
`,
  },
  {
    id: 'strings_xml',
    name: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    category: 'Values & Config',
    summary: 'All UI copy, validation errors, and formatted placeholders in one clean resource file.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Sambandh Setu</string>

    <!-- Screen 1: My Profile -->
    <string name="profile_title">My Profile</string>
    <string name="profile_subtitle">Identity, preferences &amp; Lakshan Book trust standing</string>
    <string name="name_age_format">%1$s · %2$d</string>
    <string name="height_cm_format">%1$d cm</string>
    <string name="add_height_hint">Add height</string>
    <string name="label_education">Education</string>
    <string name="label_profession">Profession</string>
    <string name="label_height">Height</string>

    <string name="trust_card_kicker">Lakshan Book Trust Score</string>
    <string name="score_pending_title">Score pending</string>
    <string name="score_pending_desc">Complete verification to unlock your 0–100 Lakshan Book trust score</string>
    <string name="btn_complete_verification">Complete Verification</string>
    <string name="score_loading_text">Loading your trust score…</string>
    <string name="score_error_text">Could not load score. Check connection and try again.</string>
    <string name="btn_retry">Retry</string>
    <string name="score_headline_format">%1$d / 100 · Grade %2$s</string>
    <string name="identity_verified_label">Identity Verified</string>

    <string name="action_view_score_details">View Score Details</string>
    <string name="action_edit_verify">Complete Verification / Edit Info</string>
    <string name="my_journey_label">My Journey</string>
    <string name="journey_empty_hint">Tap Edit Info to select up to 2 intents</string>
    <string name="reviewer_switch_label">Reviewer Demo Switch</string>

    <!-- Screen 2: Trust Score Details -->
    <string name="btn_back">← Back</string>
    <string name="score_details_title">Trust Score Details</string>
    <string name="details_pending_title">No Trust Score Yet</string>
    <string name="details_pending_desc">New accounts stay ungraded until live verification is completed. Start verification to generate your 0–100 Lakshan Book score.</string>
    <string name="btn_start_verification">Start Verification</string>
    <string name="details_loading_text">Fetching score details…</string>
    <string name="recovery_progress_line">Honesty heals: +1 point per 30 clean days</string>
    <string name="privacy_note_text">Private message content is never read—only patterns and verified reports count.</string>

    <!-- Screen 3: Complete Profile & Verify -->
    <string name="complete_profile_title">Complete Profile &amp; Verify</string>
    <string name="hint_display_name">Display Name</string>
    <string name="hint_height_cm">Height (cm)</string>
    <string name="label_looking_for">Looking For (choose 1 or 2)</string>
    <string name="consent_checkbox_label">I agree to complete a live face-check verification</string>
    <string name="btn_save_simulate">Save &amp; Simulate Verification</string>
    <string name="saving_label">Saving…</string>

    <!-- Inline Validation Errors -->
    <string name="error_name_required">Display name cannot be empty.</string>
    <string name="error_height_required">Enter your height in cm.</string>
    <string name="error_height_range">Enter a realistic height between 120 and 230 cm.</string>
    <string name="error_intent_min_one">Select at least 1 intent before saving.</string>
    <string name="error_intent_max_two">You can select up to 2 intents only.</string>
    <string name="error_consent_required">Please accept the live face-check consent to continue.</string>
</resources>
`,
  },
  {
    id: 'themes_xml',
    name: 'themes.xml',
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    category: 'Values & Config',
    summary: 'Material 3 DayNight/NoActionBar theme wired to cream background and green/rose brand tokens.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SambandhDemo" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">@color/brand_green</item>
        <item name="colorOnPrimary">@color/card_surface</item>
        <item name="colorSecondary">@color/brand_rose</item>
        <item name="android:windowBackground">@color/cream_bg</item>
        <item name="android:statusBarColor">@color/cream_bg</item>
        <item name="android:windowLightStatusBar">true</item>
    </style>
</resources>
`,
  },
  {
    id: 'bg_avatar_circle',
    name: 'bg_avatar_circle.xml',
    path: 'app/src/main/res/drawable/bg_avatar_circle.xml',
    language: 'xml',
    category: 'Values & Config',
    summary: 'Soft green circular drawable for the profile avatar initial.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="@color/brand_green_light" />
    <stroke
        android:width="1dp"
        android:color="@color/hairline_border" />
</shape>
`,
  },
  {
    id: 'manifest_xml',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'Values & Config',
    summary: 'Registers ProfileActivity as launcher alongside ScoreDetailsActivity and CompleteProfileActivity.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.SambandhDemo">

        <activity
            android:name=".CompleteProfileActivity"
            android:exported="false" />
        <activity
            android:name=".ScoreDetailsActivity"
            android:exported="false" />
        <activity
            android:name=".ProfileActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    id: 'gradle_kts',
    name: 'build.gradle.kts',
    path: 'app/build.gradle.kts',
    language: 'gradle',
    category: 'Values & Config',
    summary: 'Enables viewBinding = true and pulls Material Components 1.14.0 & ConstraintLayout.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.example.sambandhdemo"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.example.sambandhdemo"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        viewBinding = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.14.0")
    implementation("androidx.constraintlayout:constraintlayout:2.2.1")
}
`,
  },
];
