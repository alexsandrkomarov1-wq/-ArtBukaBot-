plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
val storePath=System.getenv("ANDROID_KEYSTORE_PATH")
val storePassword=System.getenv("ANDROID_KEYSTORE_PASSWORD")
val keyAlias=System.getenv("ANDROID_KEY_ALIAS")
val keyPassword=System.getenv("ANDROID_KEY_PASSWORD")
val signingReady=!storePath.isNullOrBlank()&&!storePassword.isNullOrBlank()&&!keyAlias.isNullOrBlank()&&!keyPassword.isNullOrBlank()
android {
 namespace="org.komarova.irochka"
 compileSdk=35
 defaultConfig {
  applicationId="org.komarova.irochka"
  minSdk=26
  targetSdk=35
  versionCode=System.getenv("IROCHKA_VERSION_CODE")?.toIntOrNull()?:1
  versionName="0.1.0"
 }
 signingConfigs { if(signingReady) create("ownerRelease") {
  storeFile=file(storePath!!);storePassword=storePassword!!;keyAlias=keyAlias!!;keyPassword=keyPassword!!
 } }
 buildTypes {
  debug { applicationIdSuffix=".debug" }
  release { isMinifyEnabled=false;isShrinkResources=false;if(signingReady) signingConfig=signingConfigs.getByName("ownerRelease") }
 }
 compileOptions { sourceCompatibility=JavaVersion.VERSION_17;targetCompatibility=JavaVersion.VERSION_17 }
 kotlinOptions { jvmTarget="17" }
}
dependencies {
 implementation("androidx.activity:activity-ktx:1.9.3")
 implementation("androidx.core:core-ktx:1.15.0")
 implementation("androidx.webkit:webkit:1.12.1")
}
