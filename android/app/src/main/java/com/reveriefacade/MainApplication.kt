package com.reveriefacade

import android.app.Application
import android.content.res.Configuration
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.ReactHost
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.react.soloader.OpenSourceMergedSoMapping
import com.facebook.soloader.SoLoader
import expo.modules.ApplicationLifecycleDispatcher
import expo.modules.ReactNativeHostWrapper

/**
 * Main Application class for the Android app.
 *
 * - Sets up React Native and Expo environment.
 * - Registers React packages, including custom ones (e.g. [NotificationPackage]).
 * - Configures new architecture (Fabric/TurboModules) if enabled.
 * - Initializes SoLoader and dispatches application lifecycle events.
 */
class MainApplication : Application(), ReactApplication {

  /**
   * React Native host that manages the lifecycle of the JS runtime.
   * Wraps the default host with Expo's [ReactNativeHostWrapper].
   */
  override val reactNativeHost: ReactNativeHost = ReactNativeHostWrapper(
    this,
    object : DefaultReactNativeHost(this) {
      /**
       * Provides the list of React Native packages.
       * Autolinked packages are included by default, but custom packages can be added here.
       */
      override fun getPackages(): List<ReactPackage> {
        return PackageList(this).packages.apply {
          // Register custom packages here
          add(NotificationPackage())
        }
      }

      /** Entry point for Metro bundler. */
      override fun getJSMainModuleName(): String = ".expo/.virtual-metro-entry"

      /** Enables developer support in debug mode. */
      override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

      /** Enables or disables the New Architecture (Fabric & TurboModules). */
      override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED

      /** Enables or disables Hermes JavaScript engine. */
      override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }
  )

  /**
   * Provides the [ReactHost] instance used by React Native for rendering.
   */
  override val reactHost: ReactHost
    get() = ReactNativeHostWrapper.createReactHost(applicationContext, reactNativeHost)

  /**
   * Called when the application starts.
   * Initializes SoLoader, loads New Architecture if enabled, and notifies Expo lifecycle dispatcher.
   */
  override fun onCreate() {
    super.onCreate()
    SoLoader.init(this, OpenSourceMergedSoMapping)
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      load()
    }
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
  }

  /**
   * Called when the device configuration changes (e.g., orientation, locale).
   * Passes the update to Expo's lifecycle dispatcher.
   */
  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig)
  }
}
