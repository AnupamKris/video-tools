use std::process::Command;

#[tauri::command]
async fn trim_video(
    input_path: String,
    output_path: String,
    start: f64,
    end: f64,
) -> Result<String, String> {
    let duration = end - start;

    // ffmpeg -ss <start> -i <input> -t <duration> -c copy <output>
    // Note: placing -ss before -i is faster (input seeking)

    let output = Command::new("ffmpeg")
        .args(&[
            "-ss",
            &start.to_string(),
            "-i",
            &input_path,
            "-t",
            &duration.to_string(),
            "-c",
            "copy", // Stream copy for speed/optimization
            "-y",   // Overwrite output file
            &output_path,
        ])
        .output()
        .map_err(|e| format!("Failed to execute ffmpeg: {}", e))?;

    if output.status.success() {
        Ok("Video trimmed successfully".to_string())
    } else {
        let error_message = String::from_utf8_lossy(&output.stderr);
        Err(format!("FFmpeg error: {}", error_message))
    }
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![greet, trim_video])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
