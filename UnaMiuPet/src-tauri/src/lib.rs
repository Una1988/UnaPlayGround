// 星空桌面寵物 StarryDesktopPet — Tauri 2 桌面程式入口
// 行為原則（降低防毒誤判）：不連網（CSP connect-src 'none'）、不自動啟動、
// 不注入／不掛勾其他程序、不執行 shell、不使用 packer／混淆。
// 只做透明置頂寵物視窗、主控面板視窗與系統匣選單；設定由前端存本機。
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager, WindowEvent,
};

static CLICK_THROUGH: AtomicBool = AtomicBool::new(false);

/// 前端切換滑鼠穿透時呼叫；狀態同步記在 Rust 端供系統匣判斷。
#[tauri::command]
fn set_click_through(app: tauri::AppHandle, enabled: bool) {
    CLICK_THROUGH.store(enabled, Ordering::Relaxed);
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_ignore_cursor_events(enabled);
        if !enabled {
            let _ = window.show();
        }
    }
}

#[tauri::command]
fn hide_pets(app: tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

#[tauri::command]
fn show_pets(app: tauri::AppHandle) {
    show_pets_window(&app);
}

#[tauri::command]
fn open_panel(app: tauri::AppHandle) {
    open_panel_window(&app);
}

#[tauri::command]
fn quit_app(app: tauri::AppHandle) {
    app.exit(0);
}

fn show_pets_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
        // 通知前端重播各角色專屬出場動作
        let _ = app.emit_to("main", "tray-action", "shown");
    }
}

fn open_panel_window(app: &tauri::AppHandle) {
    #[cfg(target_os = "macos")]
    {
        // 主控面板開啟時顯示在 Dock，方便切換；關閉後回到選單列模式
        let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
    }
    if let Some(panel) = app.get_webview_window("panel") {
        let _ = panel.show();
        let _ = panel.unminimize();
        let _ = panel.set_focus();
    }
}

fn toggle_visible(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            show_pets_window(app);
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            set_click_through,
            hide_pets,
            show_pets,
            open_panel,
            quit_app
        ])
        .on_window_event(|window, event| {
            // 關閉任一視窗 = 躲進系統匣／選單列，不結束程式。
            // 寵物視窗 skipTaskbar 不佔 Windows 工作列；真正結束請用系統匣「結束」。
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
                #[cfg(target_os = "macos")]
                if window.label() == "panel" {
                    // 面板關閉後回到 Accessory，不佔 Dock
                    let _ = window
                        .app_handle()
                        .set_activation_policy(tauri::ActivationPolicy::Accessory);
                }
            }
        })
        .setup(|app| {
            // macOS：預設 Accessory，不佔 Dock，只在選單列留圖示
            #[cfg(target_os = "macos")]
            {
                let _ = app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            }
            let show = MenuItem::with_id(app, "show", "顯示／躲藏夥伴", true, None::<&str>)?;
            let panel = MenuItem::with_id(app, "panel", "開啟主控面板", true, None::<&str>)?;
            let cheer = MenuItem::with_id(app, "cheer", "🚩 打氣一下", true, None::<&str>)?;
            let focus = MenuItem::with_id(app, "focus", "專注／勿擾", true, None::<&str>)?;
            let through =
                MenuItem::with_id(app, "through", "開關滑鼠穿透", true, None::<&str>)?;
            let sep = PredefinedMenuItem::separator(app)?;
            let quit = MenuItem::with_id(app, "quit", "結束", true, None::<&str>)?;
            let menu =
                Menu::with_items(app, &[&show, &panel, &cheer, &focus, &through, &sep, &quit])?;
            let mut tray = TrayIconBuilder::new()
                .tooltip("星空桌面寵物")
                .menu(&menu)
                // 左鍵切換顯示／躲藏；選單用右鍵（macOS 為點按選單列圖示的系統慣例由 Tauri 處理）
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => toggle_visible(app),
                    "panel" => open_panel_window(app),
                    "cheer" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                        }
                        let _ = app.emit_to("main", "tray-action", "cheer");
                    }
                    "focus" => {
                        let _ = app.emit_to("main", "tray-action", "focus");
                    }
                    "through" => {
                        // 穿透開啟時寵物視窗收不到滑鼠，關閉入口就是這個系統匣選單：
                        // 先在 Rust 端立即解除穿透，再通知前端同步設定（前端切換後回呼
                        // set_click_through(false)，結果一致）。開啟穿透則交給前端，
                        // 讓它先顯示提示再啟用，避免使用者找不到關閉方式。
                        if CLICK_THROUGH.load(Ordering::Relaxed) {
                            CLICK_THROUGH.store(false, Ordering::Relaxed);
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.set_ignore_cursor_events(false);
                                let _ = window.show();
                            }
                        }
                        let _ = app.emit_to("main", "tray-action", "through");
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_visible(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon().cloned() {
                tray = tray.icon(icon);
            }
            tray.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("星空桌面寵物啟動失敗");
}
