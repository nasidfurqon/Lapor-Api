package com.lapor_api.app;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Plugin native lokal untuk DeviceSettings «boundary» (class-UC-03, research R-18).
 * Membuka halaman info aplikasi Lapor Api agar Warga dapat mengaktifkan izin kamera dan lokasi
 * (UC-03 alur 2a, tombol Buka Pengaturan). Diizinkan constitution 1.1.0 ("pengaturan aplikasi").
 */
@CapacitorPlugin(name = "AppSettings")
public class AppSettingsPlugin extends Plugin {

    @PluginMethod
    public void openAppPermissionSettings(PluginCall call) {
        Intent intent = new Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", getContext().getPackageName(), null)
        );
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve();
    }
}
