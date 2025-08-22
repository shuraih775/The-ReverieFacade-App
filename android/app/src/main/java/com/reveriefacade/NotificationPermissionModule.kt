package com.reveriefacade

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import java.util.Date

/**
 * Native module for managing notification permissions, scheduling reminders,
 * and handling background tasks in a React Native app.
 *
 * Exposed to JavaScript via React Native bridge under the name `"NotificationPermissionModule"`.
 */
class NotificationPermissionModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    // Unique ID for the notification channel (must match what you defined in strings.xml)
    private val CHANNEL_ID = "reminder_notification_channel"

    /**
     * Provides the name of the module as exposed to JavaScript.
     *
     * @return The string `"NotificationPermissionModule"`.
     */
    override fun getName(): String {
        return "NotificationPermissionModule"
    }

    /**
     * Checks whether notifications are enabled for the app.
     *
     * @param promise A [Promise] that resolves to `true` if notifications are enabled, otherwise `false`.
     */
    @ReactMethod
    fun checkNotificationPermission(promise: Promise) {
        val enabled = NotificationManagerCompat.from(reactApplicationContext).areNotificationsEnabled()
        promise.resolve(enabled)
    }

    /**
     * Opens the app's notification settings screen so the user can grant permission.
     *
     * - For Android 13+ (TIRAMISU), opens the **notification permission settings**.
     * - For earlier versions, opens the **application details settings**.
     *
     * @param promise A [Promise] that resolves to `true` if settings were opened, rejects on error.
     */
    @ReactMethod
    fun requestNotificationPermission(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            try {
                val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, reactApplicationContext.packageName)
                reactApplicationContext.startActivity(intent)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("NOTIFICATION_PERMISSION_ERROR", "Could not open notification settings.", e)
            }
        } else {
            try {
                val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .setData(Uri.fromParts("package", reactApplicationContext.packageName, null))
                reactApplicationContext.startActivity(intent)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("NOTIFICATION_PERMISSION_ERROR", "Could not open app settings.", e)
            }
        }
    }

    /**
     * Schedules a notification with repeating intervals.
     *
     * Ensures proper notification channel creation on Android O+.
     *
     * @param details A [ReadableMap] containing:
     * - `id` (Int): Unique notification ID.
     * - `title` (String): Notification title.
     * - `message` (String): Notification body message.
     * - `silentStartHour` (Double): Start of silent hours.
     * - `silentEndHour` (Double): End of silent hours.
     * - `intervalMillis` (Double): Interval in milliseconds between notifications.
     * @param promise A [Promise] that resolves `true` if scheduled, rejects otherwise.
     */
    @ReactMethod
    fun scheduleNotification(details: ReadableMap, promise: Promise) {
        try {
            val notificationId = details.getInt("id")
            val title = details.getString("title") ?: "Timely Reminder"
            val message = details.getString("message") ?: "Do not Daydream. Make your reality beautiful!"
            val silentStartHour = details.getDouble("silentStartHour")
            val silentEndHour = details.getDouble("silentEndHour")
            val intervalMillis = details.getDouble("intervalMillis").toLong()

            if (intervalMillis <= 0) {
                promise.reject("INVALID_INTERVAL", "Notification intervalMillis must be greater than 0.")
                return
            }

            // Create Notification Channel for Android O+
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channelName = reactApplicationContext.getString(R.string.channel_name)
                val channelDescription = reactApplicationContext.getString(R.string.channel_description)
                val importance = NotificationManager.IMPORTANCE_HIGH
                val mChannel = NotificationChannel(CHANNEL_ID, channelName, importance)
                mChannel.description = channelDescription
                val notificationManager = reactApplicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                notificationManager.createNotificationChannel(mChannel)
            }

            val intent = Intent(reactApplicationContext, NotificationPublisher::class.java).apply {
                putExtra(NotificationPublisher.EXTRA_NOTIFICATION_ID, notificationId)
                putExtra(NotificationPublisher.EXTRA_NOTIFICATION_TITLE, title)
                putExtra(NotificationPublisher.EXTRA_NOTIFICATION_MESSAGE, message)
                putExtra(NotificationPublisher.EXTRA_SILENT_START_HOUR, silentStartHour)
                putExtra(NotificationPublisher.EXTRA_SILENT_END_HOUR, silentEndHour)
                putExtra(NotificationPublisher.EXTRA_NOTIFICATION_INTERVAL, intervalMillis)
            }

            val pendingIntentFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }

            val pendingIntent = PendingIntent.getBroadcast(
                reactApplicationContext,
                notificationId,
                intent,
                pendingIntentFlags
            )

            val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val firstTriggerAtMillis = System.currentTimeMillis() + intervalMillis

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        firstTriggerAtMillis,
                        pendingIntent
                    )
                    promise.resolve(true)
                } else {
                    promise.reject("PERMISSION_DENIED", "Exact alarm permission is not granted.")
                    return
                }
            } else {
                alarmManager.setExactAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    firstTriggerAtMillis,
                    pendingIntent
                )
                promise.resolve(true)
            }

            println("Repeating notification scheduled for ID: $notificationId, first trigger at ${Date(firstTriggerAtMillis)}, interval: ${intervalMillis / 1000} seconds")

        } catch (e: Exception) {
            promise.reject("NOTIFICATION_SCHEDULING_ERROR", "Failed to schedule repeating notification: ${e.message}", e)
        }
    }

    /**
     * Cancels a scheduled notification.
     *
     * @param notificationId The ID of the notification to cancel.
     * @param promise A [Promise] that resolves `true` if cancelled, `false` if not found.
     */
    @ReactMethod
    fun cancelNotification(notificationId: Int, promise: Promise) {
        try {
            val intent = Intent(reactApplicationContext, NotificationPublisher::class.java).apply {
                putExtra(NotificationPublisher.EXTRA_NOTIFICATION_ID, notificationId)
            }
            val pendingIntentFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_NO_CREATE
            }

            val pendingIntent = PendingIntent.getBroadcast(
                reactApplicationContext,
                notificationId,
                intent,
                pendingIntentFlags
            )

            if (pendingIntent != null) {
                val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                promise.resolve(true)
                println("Notification with ID: $notificationId cancelled.")
            } else {
                promise.resolve(false)
                println("No notification found to cancel for ID: $notificationId.")
            }
        } catch (e: Exception) {
            promise.reject("NOTIFICATION_CANCELLATION_ERROR", "Failed to cancel notification: ${e.message}", e)
        }
    }

    /**
     * Schedules a daily background task using [AlarmManager].
     *
     * @param promise A [Promise] that resolves `true` if scheduled successfully, rejects otherwise.
     */
    @ReactMethod
    fun scheduleDailyBackgroundTask(promise: Promise) {
        try {
            val dailyTaskId = 99999
            val interval = 24 * 60 * 60 * 1000L // 24 hours

            val intent = Intent(reactApplicationContext, DailyBackgroundTaskReceiver::class.java)

            val pendingIntentFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }

            val pendingIntent = PendingIntent.getBroadcast(
                reactApplicationContext,
                dailyTaskId,
                intent,
                pendingIntentFlags
            )

            val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            alarmManager.setInexactRepeating(
                AlarmManager.RTC_WAKEUP,
                System.currentTimeMillis() + interval,
                interval,
                pendingIntent
            )

            promise.resolve(true)
            println("Daily background task scheduled for every ${interval / (1000 * 60 * 60)} hours.")

        } catch (e: Exception) {
            promise.reject("DAILY_TASK_SCHEDULE_ERROR", "Failed to schedule daily background task: ${e.message}", e)
        }
    }

    /**
     * Cancels a previously scheduled daily background task.
     *
     * @param promise A [Promise] that resolves `true` if cancelled, `false` if not found.
     */
    @ReactMethod
    fun cancelDailyBackgroundTask(promise: Promise) {
        try {
            val dailyTaskId = 99999
            val intent = Intent(reactApplicationContext, DailyBackgroundTaskReceiver::class.java)

            val pendingIntentFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_NO_CREATE
            }

            val pendingIntent = PendingIntent.getBroadcast(
                reactApplicationContext,
                dailyTaskId,
                intent,
                pendingIntentFlags
            )

            if (pendingIntent != null) {
                val alarmManager = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                promise.resolve(true)
                println("Daily background task with ID: $dailyTaskId cancelled.")
            } else {
                promise.resolve(false)
                println("No daily background task found to cancel for ID: $dailyTaskId.")
            }
        } catch (e: Exception) {
            promise.reject("DAILY_TASK_CANCEL_ERROR", "Failed to cancel daily background task: ${e.message}", e)
        }
    }
}
