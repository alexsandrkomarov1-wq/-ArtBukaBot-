plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
val envStorePath=System.getenv("ANDROID_KEYSTORE_PATH")
val envStorePassword=System.getenv("ANDROID_KEYSTORE_PASSWORD")
val envKeyAlias=System.getenv("ANDROID_KEY_ALIAS")
val envKeyPassword=System.getenv("ANDROID_KEY_PASSWORD")
val signingReady=!envStorePath.isNullOrBlank()&&!envStorePassword.isNullOrBlank()&&!envKeyAlias.isNullOrBlank()&&!envKeyPassword.isNullOrBlank()
android {
 namespace="org.komarova.irochka"
 compileSdk=36
 defaultConfig {
  applicationId="org.komarova.irochka"
  minSdk=34
  targetSdk=36
  versionCode=System.getenv("IROCHKA_VERSION_CODE")?.toIntOrNull()?:1
  versionName="0.2.14"
 }
 signingConfigs {
  if(signingReady) create("ownerRelease") {
   storeFile=file(envStorePath!!)
   storePassword=envStorePassword!!
   keyAlias=envKeyAlias!!
   keyPassword=envKeyPassword!!
  }
 }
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
