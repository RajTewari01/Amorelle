"use client";

import type { RefObject } from "react";

interface ReelStudioModalProps {
  readonly open: boolean;
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly playbackRef: RefObject<HTMLVideoElement | null>;
  readonly isRecording: boolean;
  readonly timerText: string;
  readonly statusText: string;
  readonly musicEnabled: boolean;
  readonly downloadUrl: string | null;
  readonly downloadFilename: string;
  readonly onClose: () => void;
  readonly onReplay: () => void;
  readonly onRecord: () => void;
  readonly onToggleMusic: () => void;
}

export function ReelStudioModal({
  open,
  canvasRef,
  playbackRef,
  isRecording,
  timerText,
  statusText,
  musicEnabled,
  downloadUrl,
  downloadFilename,
  onClose,
  onReplay,
  onRecord,
  onToggleMusic
}: ReelStudioModalProps) {
  return (
    <div className={`reel-modal${open ? " open" : ""}`} aria-hidden={!open}>
      <div className="reel-topbar">
        <div className="reel-heading">
          <span>Reel Video Studio · 9:16</span>
          <span className={`rec-badge${isRecording ? " active" : ""}`}>
            <span className="rec-dot" />
            <span>{timerText}</span>
          </span>
        </div>
        <button
          type="button"
          className="drawer-close"
          onClick={onClose}
          aria-label="Close Reel Studio"
        >
          ✕
        </button>
      </div>

      <div className="reel-stage-wrap">
        <canvas
          ref={canvasRef}
          width={720}
          height={1280}
          style={{ display: downloadUrl ? "none" : "block" }}
        />
        <video
          ref={playbackRef}
          src={downloadUrl ?? undefined}
          controls
          playsInline
          loop
          autoPlay
          style={{ display: downloadUrl ? "block" : "none" }}
        />
      </div>

      <div className="reel-actions">
        <button type="button" className="ctrl-btn" onClick={onReplay}>
          Replay Preview
        </button>
        <button type="button" className="ctrl-btn reel-btn" onClick={onRecord}>
          Record &amp; Export Video (16s)
        </button>
        <button
          type="button"
          className={`ctrl-btn${musicEnabled ? " active" : ""}`}
          onClick={onToggleMusic}
        >
          {musicEnabled ? "Music: On" : "Music: Off"}
        </button>
        {downloadUrl ? (
          <a
            className="ctrl-btn reel-btn"
            style={{ textDecoration: "none" }}
            href={downloadUrl}
            download={downloadFilename}
          >
            Download Video
          </a>
        ) : null}
      </div>

      <div className="reel-status">{statusText}</div>
    </div>
  );
}
