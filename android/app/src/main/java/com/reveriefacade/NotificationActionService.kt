package com.reveriefacade

import android.content.Intent
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.ReactNativeHost // This import is correctly needed here
import com.facebook.react.ReactApplication 

/**
 * Service that bridges Android notifications with React Native
 * by running a Headless JS task in the background.
 *
 * This allows the app to process notification actions
 * (e.g., dismiss, snooze, custom responses) even when the app
 * is not in the foreground.
 *
 * The task name must match the one registered in JavaScript
 * (`NotificationActionTask`).
 */
class NotificationActionService : HeadlessJsTaskService() {
    /**
     * Retrieves the task configuration for the Headless JS execution.
     *
     * @param intent The [Intent] that triggered the service,
     *               expected to contain extras with action data.
     * @return [HeadlessJsTaskConfig] with task name and extras,
     *         or `null` if no extras are provided.
     */
    override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
        println("NotificationActionService: getTaskConfig called!") 
        val extras = intent?.extras
        return if (extras != null) {
            println("NotificationActionService: Extras received: $extras")
            HeadlessJsTaskConfig(
                "NotificationActionTask",
                Arguments.fromBundle(extras),
                5000,
                true
            )
        } else {
            println("NotificationActionService: No extras in intent.")
            null
        }
    }
}
