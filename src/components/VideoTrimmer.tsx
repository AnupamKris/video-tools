import { useState, useRef, useEffect, useCallback } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { convertFileSrc } from "@tauri-apps/api/core";
import {
  Upload,
  Scissors,
  Play,
  Pause,
  Save,
  X,
  AlertCircle,
} from "lucide-react";
import clsx from "clsx";

export default function VideoTrimmer({ onBack }: { onBack: () => void }) {
  const [videoPath, setVideoPath] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<"start" | "end" | null>(null);

  const formatTime = (seconds: number) => {
    const date = new Date(0);
    date.setSeconds(seconds);
    return date.toISOString().substring(11, 19);
  };

  const handleOpenFile = async () => {
    try {
      const file = await open({
        multiple: false,
        filters: [
          {
            name: "Video",
            extensions: ["mp4", "mkv", "mov", "avi", "webm"],
          },
        ],
      });

      if (file) {
        setVideoPath(file as string);
        setVideoSrc(convertFileSrc(file as string));
        setRange([0, 0]);
        setDuration(0);
        setCurrentTime(0);
        setMessage(null);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to open file" });
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      setDuration(dur);
      setRange([0, dur]);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const curr = videoRef.current.currentTime;
      setCurrentTime(curr);

      // Stop if we reach the end of the selected range
      if (curr >= range[1] && isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        videoRef.current.currentTime = range[0];
      }
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        if (videoRef.current.currentTime >= range[1]) {
          videoRef.current.currentTime = range[0];
        }
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleExport = async () => {
    if (!videoPath) return;

    try {
      const outputPath = await save({
        filters: [
          {
            name: "Video",
            extensions: ["mp4"],
          },
        ],
        defaultPath: "trimmed_video.mp4",
      });

      if (!outputPath) return;

      setIsProcessing(true);
      setMessage(null);

      await invoke("trim_video", {
        inputPath: videoPath,
        outputPath: outputPath,
        start: range[0],
        end: range[1],
      });

      setMessage({ type: "success", text: "Video exported successfully!" });
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: typeof err === "string" ? err : "Export failed",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Custom Slider Logic
  const handleMouseDown = (_: React.MouseEvent, type: "start" | "end") => {
    isDraggingRef.current = type;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!timelineRef.current || !isDraggingRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const percentage = x / rect.width;
      const time = percentage * duration;

      setRange((prev) => {
        if (isDraggingRef.current === "start") {
          return [Math.min(time, prev[1] - 0.1), prev[1]];
        } else {
          return [prev[0], Math.max(time, prev[0] + 0.1)];
        }
      });

      // Update video preview
      if (videoRef.current && !isPlaying) {
        videoRef.current.currentTime = time;
      }
    },
    [duration, isPlaying]
  );

  const handleMouseUp = () => {
    isDraggingRef.current = null;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  // Seek on timeline click
  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current || isDraggingRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const time = percentage * duration;

    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove]);

  return (
    <div className="video-trimmer h-full flex flex-col bg-[#1a1a1a] text-white p-6 overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-700 rounded-full"
          >
            <X size={20} />
          </button>
          <h2 className="text-xl font-bold">Video Trimmer</h2>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleOpenFile}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
          >
            <Upload size={18} />
            Open Video
          </button>

          <button
            onClick={handleExport}
            disabled={!videoPath || isProcessing}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium",
              !videoPath || isProcessing
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white"
            )}
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            Export
          </button>
        </div>
      </div>

      {message && (
        <div
          className={clsx(
            "mb-4 p-3 rounded-lg flex items-center gap-2",
            message.type === "success"
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          )}
        >
          <AlertCircle size={18} />
          {message.text}
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center bg-black/50 rounded-xl overflow-hidden relative mb-6">
        {videoSrc ? (
          <video
            ref={videoRef}
            src={videoSrc}
            className="max-h-full max-w-full"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
          />
        ) : (
          <div className="text-center text-gray-500">
            <Scissors size={48} className="mx-auto mb-4 opacity-50" />
            <p>Open a video to start trimming</p>
          </div>
        )}
      </div>

      {/* Timeline Controls */}
      <div className="bg-gray-800/50 p-4 rounded-xl">
        <div className="flex justify-between text-sm font-mono text-gray-400 mb-2">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <div
          ref={timelineRef}
          className="relative h-12 bg-gray-900 rounded-lg cursor-pointer select-none mb-4"
          onClick={handleTimelineClick}
        >
          {/* Progress Bar */}
          <div
            className="absolute top-0 bottom-0 left-0 bg-gray-700/30 pointer-events-none"
            style={{ width: `${(currentTime / duration) * 100}%` }}
          />

          {/* Trim Range Overlay */}
          <div
            className="absolute top-0 bottom-0 bg-blue-500/20 border-x-2 border-blue-500"
            style={{
              left: `${(range[0] / duration) * 100}%`,
              right: `${100 - (range[1] / duration) * 100}%`,
            }}
          >
            {/* Drag Handles */}
            <div
              className="absolute left-0 top-0 bottom-0 w-4 -ml-2 cursor-ew-resize hover:bg-blue-500/50 transition group flex items-center justify-center"
              onMouseDown={(e) => {
                e.stopPropagation();
                handleMouseDown(e, "start");
              }}
            >
              <div className="h-6 w-1 bg-blue-400 rounded-full" />
            </div>
            <div
              className="absolute right-0 top-0 bottom-0 w-4 -mr-2 cursor-ew-resize hover:bg-blue-500/50 transition group flex items-center justify-center"
              onMouseDown={(e) => {
                e.stopPropagation();
                handleMouseDown(e, "end");
              }}
            >
              <div className="h-6 w-1 bg-blue-400 rounded-full" />
            </div>
          </div>

          {/* Current Time Indicator */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
            style={{ left: `${(currentTime / duration) * 100}%` }}
          />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-4">
            <div className="text-sm">
              <span className="text-gray-400">Start:</span>{" "}
              <span className="font-mono">{formatTime(range[0])}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">End:</span>{" "}
              <span className="font-mono">{formatTime(range[1])}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Duration:</span>{" "}
              <span className="font-mono text-blue-400">
                {formatTime(range[1] - range[0])}
              </span>
            </div>
          </div>

          <button
            onClick={togglePlay}
            disabled={!videoPath}
            className="p-3 bg-blue-600 hover:bg-blue-500 rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
