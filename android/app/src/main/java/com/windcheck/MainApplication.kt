package com.windcheck

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
      // The test build is debuggable but has its JavaScript bundled in, so it skips Metro.
      useDevSupport = BuildConfig.DEBUG && !BuildConfig.E2E_BUILD,
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
