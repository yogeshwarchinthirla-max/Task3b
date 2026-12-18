import JSZip from 'jszip';
import { ANDROID_FILES } from '../data/androidCodeFiles';

const ROOT_BUILD_GRADLE = `plugins {
    id("com.android.application") version "8.9.1" apply false
    id("org.jetbrains.kotlin.android") version "2.1.20" apply false
}
`;

const SETTINGS_GRADLE = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "SambandhDemo"
include(":app")
`;

const GRADLE_PROPERTIES = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

const GITHUB_APK_WORKFLOW = `name: Build Shareable Debug APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.11.1

      - name: Build Debug APK
        run: gradle assembleDebug

      - name: Upload Shareable Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: sambandh-setu-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`;

const PROJECT_README = `# Sambandh Setu — Android Views Demo

3-screen Kotlin + XML (View Binding + Material 3) Android prototype implementing:
1. Screen 1 (\`ProfileActivity\`): Cleaned profile card, 4-state Lakshan Book Trust Score card, Quick Actions, and Reviewer Demo Switch.
2. Screen 2 (\`ScoreDetailsActivity\`): State-driven trust score breakdown (Consistency, Parallelism, Pressure, Follow-through) and privacy notice.
3. Screen 3 (\`CompleteProfileActivity\`): Live \`TextInputLayout\` validation, 1–2 intent rule, verification consent, and simulated save.

## Build Debug APK
- **Android Studio**: Open this folder in Android Studio, allow Gradle sync, and choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
- **GitHub Actions (Cloud APK)**: Push this repository to GitHub; the included \`.github/workflows/build-apk.yml\` workflow compiles \`app-debug.apk\` and attaches it as a downloadable artifact.
`;

export async function downloadAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();

  zip.file('build.gradle.kts', ROOT_BUILD_GRADLE);
  zip.file('settings.gradle.kts', SETTINGS_GRADLE);
  zip.file('gradle.properties', GRADLE_PROPERTIES);
  zip.file('README.md', PROJECT_README);
  zip.file('.github/workflows/build-apk.yml', GITHUB_APK_WORKFLOW);

  for (const file of ANDROID_FILES) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sambandh-setu-android-project.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
