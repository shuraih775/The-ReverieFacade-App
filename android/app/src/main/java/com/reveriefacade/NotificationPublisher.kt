package com.reveriefacade 

import android.app.AlarmManager
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import java.util.Calendar
import com.facebook.react.bridge.ReactApplicationContext

/**
 * NotificationPublisher
 *
 * @description A BroadcastReceiver responsible for displaying reminders as notifications
 * and automatically rescheduling the next alarm after one fires.
 *
 * ## Key Features
 * - Reads notification details (title, message, silent hours, interval) from the intent.
 * - Skips showing notifications during user-defined silent hours.
 * - Displays actionable notifications with two buttons:
 *   - **Not Daydreaming**
 *   - **Daydreaming**
 * - Reschedules the next alarm based on the provided interval (continuous reminders).
 *
 * ## Flow
 * 1. Triggered by [AlarmManager] at the scheduled time.
 * 2. Checks if the current time falls within the defined silent hours.
 *    - If yes → skips notification.
 *    - If no → builds and displays the notification with action buttons.
 * 3. Regardless of silence, computes the next trigger time and
 *    re-schedules itself using [AlarmManager.setExactAndAllowWhileIdle].
 *
 * @see NotificationPermissionModule
 * @see NotificationActionReceiver
 */
class NotificationPublisher : BroadcastReceiver() {

    private val CHANNEL_ID = "reminder_notification_channel"

    /**
     * Constants for intent extras and actions used in notifications.
     *
     * - [ACTION_NOT_DAYDREAMING] → User taps "Not Daydreaming".
     * - [ACTION_DAYDREAMING] → User taps "Daydreaming".
     * - Extras include ID, title, message, silent hours, and interval.
     */
    companion object {
        const val ACTION_NOT_DAYDREAMING = "com.reveriefacade.NOT_DAYDREAMING"
        const val ACTION_DAYDREAMING = "com.reveriefacade.DAYDREAMING"
        const val EXTRA_NOTIFICATION_ID = "notification_id"
        const val EXTRA_NOTIFICATION_TITLE = "notification_title"
        const val EXTRA_NOTIFICATION_MESSAGE = "notification_message"
        const val EXTRA_SILENT_START_HOUR = "silent_start_hour"
        const val EXTRA_SILENT_END_HOUR = "silent_end_hour"    
        const val EXTRA_NOTIFICATION_INTERVAL = "notification_interval"    
    }

    /**
     * Called by the system when the alarm is triggered.
     * Handles notification display and schedules the next alarm.
     *
     * @param context The application context.
     * @param intent The intent containing notification details.
     */
    override fun onReceive(context: Context, intent: Intent) {
        val notificationManager = NotificationManagerCompat.from(context)

        val notificationId = intent.getIntExtra(EXTRA_NOTIFICATION_ID, 0)
        val title = intent.getStringExtra(EXTRA_NOTIFICATION_TITLE) ?: "Timely Reminder"
        val message = intent.getStringExtra(EXTRA_NOTIFICATION_MESSAGE) ?: "Do not Daydream. Make your reality beautiful!"
        val silentStart = intent.getDoubleExtra(EXTRA_SILENT_START_HOUR, 22.0)
        val silentEnd = intent.getDoubleExtra(EXTRA_SILENT_END_HOUR, 7.0)

        val cal = Calendar.getInstance()
        val hour = cal.get(Calendar.HOUR_OF_DAY) + cal.get(Calendar.MINUTE) / 60.0

        val isSilentTime = if (silentStart < silentEnd) {
            hour >= silentStart && hour < silentEnd
        } else {
            hour >= silentStart || hour < silentEnd
        }

        println("Hour: $hour, SilentStart: $silentStart, SilentEnd: $silentEnd")

        if (isSilentTime) {
            println("Skipping notification: $hour is within silent hours ($silentStart-$silentEnd)")
        } else {
            // Build actionable notification with "Daydreaming" and "Not Daydreaming"
            // --- Create Intents and PendingIntents for Action Buttons ---

        // Intent for "Not Daydreaming" action
        val notDaydreamingIntent = Intent(context, NotificationActionReceiver::class.java).apply {
            action = ACTION_NOT_DAYDREAMING
            putExtra(EXTRA_NOTIFICATION_ID, notificationId)
            putExtra(EXTRA_NOTIFICATION_TITLE, title) // Pass original title/message
            putExtra(EXTRA_NOTIFICATION_MESSAGE, message)
        }
        val notDaydreamingPendingIntent = PendingIntent.getBroadcast(
            context,
            notificationId + 1000, // Use a different request code for actions
            notDaydreamingIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        )

        // Intent for "Daydreaming" action
        val daydreamingIntent = Intent(context, NotificationActionReceiver::class.java).apply {
            action = ACTION_DAYDREAMING
            putExtra(EXTRA_NOTIFICATION_ID, notificationId)
            putExtra(EXTRA_NOTIFICATION_TITLE, title) // Pass original title/message
            putExtra(EXTRA_NOTIFICATION_MESSAGE, message)
        }
        val daydreamingPendingIntent = PendingIntent.getBroadcast(
            context,
            notificationId + 2000, // Use another different request code
            daydreamingIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        )

        // --- Build the Notification ---
        val builder = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_background) // IMPORTANT: Replace with your own icon! e.g., R.drawable.my_notification_icon
            .setContentTitle(title)
            .setContentText(message)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true) // Dismiss notification when tapped (or action button is clicked)

        // Add action buttons
        builder.addAction(android.R.drawable.ic_media_pause, "Not daydreaming", notDaydreamingPendingIntent)
        builder.addAction(android.R.drawable.ic_media_play, "Daydreaming", daydreamingPendingIntent)


        // Optional: Set Content Intent to open app when notification body is tapped
        val appIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        appIntent?.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK // Ensures app opens fresh
        val contentPendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            appIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        )
        builder.setContentIntent(contentPendingIntent)


        // Show the notification
        notificationManager.notify(notificationId, builder.build())

        println("Notification received and displayed for ID: $notificationId with action buttons.")
        

        }

        // 🔁 Reschedule the next alarm for continuous reminders
        val intervalMillis = intent.getLongExtra(EXTRA_NOTIFICATION_INTERVAL, 0)
        if (intervalMillis > 0) {
            val nextTriggerAtMillis = System.currentTimeMillis() + intervalMillis
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

            val pendingIntentFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }

            val pendingIntent = PendingIntent.getBroadcast(
                context,
                notificationId,
                intent,
                pendingIntentFlags
            )

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        nextTriggerAtMillis,
                        pendingIntent
                    )
                }
            } else {
                alarmManager.setExactAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    nextTriggerAtMillis,
                    pendingIntent
                )
            }
        }
    }
}
