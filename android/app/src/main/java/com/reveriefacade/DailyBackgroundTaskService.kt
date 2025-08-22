package com.reveriefacade

import android.content.Intent
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.ReactNativeHost // Ensure this import is here

class DailyBackgroundTaskService : HeadlessJsTaskService() {

    // You need to provide your ReactNativeHost instance here
    // This assumes your MainApplication implements ReactApplication and has reactNativeHost
    override fun getReactNativeHost(): ReactNativeHost {
        return (application as com.reveriefacade.MainApplication).reactNativeHost
    }

    override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
        val extras = intent?.extras // In this case, extras might be null or empty, if not passed by receiver
        return HeadlessJsTaskConfig(
            "DailyBackgroundUpdateTask", // 🔴 This MUST match the name in AppRegistry.registerComponent in your JS
            Arguments.fromBundle(extras ?: Bundle()), // Pass an empty Bundle if extras is null
            30000, // Timeout for the task (e.g., 30 seconds for math/rescheduling)
            true // Whether to destroy service when task finishes
        )
    }
}