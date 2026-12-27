plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}
val releaseStorePath = System.getenv("ANDROID_KEYSTORE_PATH")
val releaseStorePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
val releaseKeyAlias = System.getenv("ANDROID_KEY_ALIAS")
val releaseKeyPassword = System.getenv("ANDROID_KEY_PASSWORD")
val ownerReleaseSigningReady = !releaseStorePath.isNullOrBlank() && !releaseStorePassword.isNullOrBlank() && !releaseKeyAlias.isNullOrBlank() && !releaseKeyPassword.isNullOrBlank()

android {
    namespace = "org.komarova.core"
    compileSdk = 35
    defaultConfig {
        applicationId = "org.komarova.core"
        minSdk = 26
        targetSdk = 35
        // CI assigns a strictly increasing versionCode so installed apps can receive every release.
        versionCode = System.getenv("ANDROID_VERSION_CODE")?.toIntOrNull() ?: 6
        // v1.2.24 release: keep Android and desktop update channels aligned.
        // The family-board portrait is a lightweight alpha-WebP and never captures input.
        // Offline cache v109 includes the full-body portrait and shared cross-page Ira context reader.
        // Stability and PWA audits now assert the same cache contract.
        // Release pipeline explicitly requested by repository owner on 2026-12-22.
        versionName = "1.2.24"
    }
    signingConfigs {
        if (ownerReleaseSigningReady) {
            create("ownerRelease") {
                storeFile = file(releaseStorePath!!)
                storePassword = releaseStorePassword!!
                keyAlias = releaseKeyAlias!!
                keyPassword = releaseKeyPassword!!
            }
        }
    }
    buildTypes {
        debug { applicationIdSuffix = ".debug" }
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            if (ownerReleaseSigningReady) signingConfig = signingConfigs.getByName("ownerRelease")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
}
dependencies {
    implementation(project(":shared-core"))
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.documentfile:documentfile:1.0.1")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.media3:media3-exoplayer:1.9.4")
    implementation("androidx.media3:media3-ui:1.9.4")
    implementation("org.maplibre.gl:android-sdk:13.8.0")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
