package org.zamos.zam

import android.Manifest
import android.app.Activity
import android.content.Context
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.Permission
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.Plugin
import java.util.concurrent.TimeUnit

@InvokeArg
class ReminderScheduleArgs {
  var enabled: Boolean = false
  var initialDelayMs: Long = 0
}

/** The app also sends `badge`, which only iOS shows. */
@InvokeArg
class ReminderMessageArgs {
  var text: String = ""
}

@TauriPlugin(
  permissions = [
    Permission(strings = [Manifest.permission.POST_NOTIFICATIONS], alias = "notifications"),
  ],
)
class ReminderPlugin(private val activity: Activity) : Plugin(activity) {
  private val preferences = activity.getSharedPreferences(
    ReminderStore.PREFS,
    Context.MODE_PRIVATE,
  )

  @Command
  fun schedule(invoke: Invoke) {
    val args = invoke.parseArgs(ReminderScheduleArgs::class.java)
    val workManager = WorkManager.getInstance(activity.applicationContext)
    if (!args.enabled) {
      workManager.cancelUniqueWork(UNIQUE_WORK)
      invoke.resolve()
      return
    }
    val request = PeriodicWorkRequest.Builder(
      DueReminderWorker::class.java,
      24,
      TimeUnit.HOURS,
    )
      .setInitialDelay(args.initialDelayMs.coerceAtLeast(0), TimeUnit.MILLISECONDS)
      .build()
    workManager.enqueueUniquePeriodicWork(
      UNIQUE_WORK,
      ExistingPeriodicWorkPolicy.UPDATE,
      request,
    )
    invoke.resolve()
  }

  @Command
  fun updateMessage(invoke: Invoke) {
    val args = invoke.parseArgs(ReminderMessageArgs::class.java)
    preferences.edit()
      .putString(ReminderStore.KEY_TEXT, args.text)
      .remove(ReminderStore.KEY_OLD_DUE_COUNT)
      .commit()
    invoke.resolve()
  }

  companion object {
    const val UNIQUE_WORK = "zam-due-reminder"
  }
}

/** Shared preference names for the reminder text, read by the worker. */
object ReminderStore {
  const val PREFS = "zam_reminder"
  const val KEY_TEXT = "text"

  /** Written by versions that worded the notification here. */
  const val KEY_OLD_DUE_COUNT = "due_count"
}
