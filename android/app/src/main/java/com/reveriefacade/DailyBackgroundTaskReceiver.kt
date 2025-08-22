package com.reveriefacade

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Bundle
import com.facebook.react.HeadlessJsTaskService

class DailyBackgroundTaskReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        println("DailyBackgroundTaskReceiver: Alarm received! Starting Headless JS Task.")

        val serviceIntent = Intent(context, DailyBackgroundTaskService::class.java)
        // You can pass any initial data needed by your JS task here
        // serviceIntent.putExtras(Bundle().apply { putString("eventType", "DAILY_ALARM") })

        context.startService(serviceIntent)
    }
}