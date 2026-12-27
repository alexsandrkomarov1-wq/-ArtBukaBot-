plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.multiplatform")
}
kotlin {
    androidTarget()
    jvm()
    iosArm64()
    iosSimulatorArm64()
    sourceSets {
        commonMain.dependencies {}
        commonTest.dependencies { implementation(kotlin("test")) }
    }
}
android {
    namespace = "org.komarova.core.shared"
    compileSdk = 35
    defaultConfig { minSdk = 26 }
}
