package org.komarova.core

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/** Passive home-screen launcher for Ira. No polling, services, microphone or model startup. */
class IraAssistantWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { id ->
            val launch = Intent(context, NativeAssistantActivity::class.java).apply {
                putExtra("entry", "home_widget")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            }
            val pending = PendingIntent.getActivity(
                context, id, launch,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val views = RemoteViews(context.packageName, R.layout.ira_assistant_widget).apply {
                setOnClickPendingIntent(R.id.ira_widget_root, pending)
                setOnClickPendingIntent(R.id.ira_widget_launch, pending)
            }
            manager.updateAppWidget(id, views)
        }
    }
}