package com.reveriefacade 

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager
import java.util.Collections

/**
 * Custom React Package that registers native modules with React Native.
 *
 * This package is responsible for exposing the `NotificationPermissionModule`
 * to the JavaScript side of the React Native app.
 */
class NotificationPackage : ReactPackage {

    /**
     * Creates and returns a list of native modules to be registered with React Native.
     *
     * @param reactContext The context used by React Native to access application resources.
     * @return A list containing instances of native modules.
     */
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        val modules = ArrayList<NativeModule>()
        // Add your custom module here
        modules.add(NotificationPermissionModule(reactContext))
        return modules
    }

    /**
     * Creates and returns a list of view managers to be registered with React Native.
     * 
     * This implementation returns an empty list since no custom views are provided.
     *
     * @param reactContext The context used by React Native to access application resources.
     * @return An empty list of view managers.
     */
    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return Collections.emptyList()
    }
}
