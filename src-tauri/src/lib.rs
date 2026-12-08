pub mod commands;
pub mod dependencies;
pub mod downloader;
pub mod error;
pub mod extractor;
pub mod models;
pub mod quality;
pub mod server;
pub mod validator;

use commands::{
    cancel_download, check_system_dependencies, download_video, inspect_url,
    install_system_dependencies, open_download_window, pause_download, set_recent_folders,
    validate_url,
};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .manage(downloader::DownloadRegistry::default())
        .manage(server::RecentFolders::default())
        .setup(|app| {
            server::start_extension_server(app.handle().clone());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            inspect_url,
            download_video,
            validate_url,
            cancel_download,
            pause_download,
            open_download_window,
            set_recent_folders,
            check_system_dependencies,
            install_system_dependencies
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
