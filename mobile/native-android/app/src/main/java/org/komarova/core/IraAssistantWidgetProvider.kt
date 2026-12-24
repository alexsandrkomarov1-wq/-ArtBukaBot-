package org.komarova.core

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/**
 * A deliberately passive home-screen entry point.
 *
 * It schedules no work, polls no service and does not keep the assistant or
 * the local model alive. The native assistant is opened only after a tap.
 */
class IraAssistantWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        appWidgetIds.forEach { widgetId ->
            val launchIntent = Intent(context, NativeAssistantActivity::class.java).apply {
                putExtra("entry", "home_widget")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            }
            val launchPendingIntent = PendingIntent.getActivity(
                context,
                widgetId,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val views = RemoteViews(context.packageName, R.layout.ira_assistant_widget)
            views.setOnClickPendingIntent(R.id.ira_widget_root, launchPendingIntent)
            views.setOnClickPendingIntent(R.id.ira_widget_launch, launchPendingIntent)
            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}