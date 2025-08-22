package com.reveriefacade

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService // Keep this import for starting the service
import com.facebook.react.bridge.Arguments // Keep this import for Arguments.fromBundle

/**
 * [NotificationActionReceiver]
 *
 * @description A broadcast receiver that handles user interactions with notification
 * action buttons (e.g., dismiss, snooze, mark as done). Once an action is clicked,
 * it dismisses the corresponding notification and forwards the action details to
 * JavaScript via a Headless JS task.
 *
 * @see NotificationPublisher for constants used in notification extras
 * @see NotificationActionService for handling the JS task execution
 */
class NotificationActionReceiver : BroadcastReceiver() {

    /**
     * Called when a broadcast is received (triggered by a notification action).
     *
     * @param context The [Context] in which the receiver is running.
     * @param intent The broadcast [Intent] containing action details and notification data.
     *
     * The method performs the following:
     * - Cancels the notification to prevent it from lingering.
     * - Extracts action metadata (ID, title, message).
     * - Packages data into a [Bundle] with a timestamp.
     * - Starts [NotificationActionService] to forward the data to React Native's Headless JS.
     */
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val notificationId = intent.getIntExtra(NotificationPublisher.EXTRA_NOTIFICATION_ID, 0)
        val title = intent.getStringExtra(NotificationPublisher.EXTRA_NOTIFICATION_TITLE)
        val message = intent.getStringExtra(NotificationPublisher.EXTRA_NOTIFICATION_MESSAGE)

        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
        notificationManager.cancel(notificationId)

        val bundle = Bundle().apply {
            putString("action", action)
            putInt("notificationId", notificationId)
            putString("title", title)
            putString("message", message)
            putLong("timestamp", System.currentTimeMillis())
        }

        val serviceIntent = Intent(context, NotificationActionService::class.java).apply {
            putExtras(bundle)
        }
        context.startService(serviceIntent)

        println("Notification action '$action' for ID $notificationId triggered Headless JS Task.")
    }
}
