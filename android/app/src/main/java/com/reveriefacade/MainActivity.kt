package com.reveriefacade

import android.os.Build
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import expo.modules.ReactActivityDelegateWrapper
import expo.modules.splashscreen.SplashScreenManager

/**
 * MainActivity
 *
 * Entry point for the Android app.
 * - Sets up the splash screen.
 * - Provides the main React component name.
 * - Configures the React activity delegate with new architecture support.
 * - Customizes back button behavior for Android 11 and below.
 */
class MainActivity : ReactActivity() {

  override fun onCreate(savedInstanceState: Bundle?) {
    // Register splash screen before calling super
    SplashScreenManager.registerOnActivity(this)
    super.onCreate(null)
  }

  /** @return The name of the root React component. */
  override fun getMainComponentName(): String = "main"

  /**
   * Creates the ReactActivityDelegate.
   * Wraps [DefaultReactActivityDelegate] to optionally enable Fabric (new architecture).
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
      this,
      BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
      object : DefaultReactActivityDelegate(
        this,
        mainComponentName,
        fabricEnabled
      ) {}
    )
  }

  /**
   * Custom back button handling:
   * - On Android 11 (R) and below → move root activity to background instead of finishing it.
   * - On Android 12 (S) and above → use default behavior (system manages correctly).
   */
  override fun invokeDefaultOnBackPressed() {
    if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
      if (!moveTaskToBack(false)) {
        super.invokeDefaultOnBackPressed()
      }
      return
    }
    super.invokeDefaultOnBackPressed()
  }
}
