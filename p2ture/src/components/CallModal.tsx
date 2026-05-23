"use client";

import React from "react";
import { useCall } from "./CallProvider";

export function CallModal() {
  const {
    receivingCall,
    callAccepted,
    callEnded,
    callerName,
    callType,
    answerCall,
    endCall,
    myVideo,
    userVideo,
    stream,
    remoteUserId
  } = useCall();

  // If no call is active or incoming, don't show the modal
  if (!receivingCall && !callAccepted) return null;
  if (callEnded) return null;

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.8)",
      zIndex: 99999,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(8px)"
    }}>
      {/* INCOMING CALL SCREEN */}
      {receivingCall && !callAccepted && (
        <div style={{ textAlign: "center", color: "white" }}>
          <div style={{ width: "80px", height: "80px", background: "var(--p2t-primary)", borderRadius: "50%", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", animation: "pulse 1.5s infinite" }}>
            {callType === "video" ? "🎥" : "📞"}
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "8px" }}>Panggilan Masuk</h2>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.7)", marginBottom: "40px" }}>{callerName}</p>
          
          <div style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
            <button onClick={() => endCall()} style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#ff4b4b", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>
            </button>
            <button onClick={answerCall} style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#10b981", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", animation: "bounce 2s infinite" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE CALL SCREEN */}
      {callAccepted && !callEnded && (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative" }}>
          
          {/* Remote Video (Full Screen) */}
          <div style={{ flex: 1, background: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {callType === "video" ? (
              <video playsInline ref={userVideo} autoPlay style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ textAlign: "center", color: "white" }}>
                <div style={{ width: "100px", height: "100px", background: "var(--bg-tertiary)", borderRadius: "50%", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px" }}>
                  👤
                </div>
                <h2>Panggilan Suara</h2>
              </div>
            )}
          </div>

          {/* Local Video (Picture in Picture) */}
          {stream && callType === "video" && (
            <div style={{ position: "absolute", top: "20px", right: "20px", width: "120px", height: "160px", background: "#000", borderRadius: "12px", overflow: "hidden", border: "2px solid rgba(255,255,255,0.2)" }}>
              <video playsInline muted ref={myVideo} autoPlay style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}

          {/* Controls */}
          <div style={{ position: "absolute", bottom: "40px", left: "0", right: "0", display: "flex", justifyContent: "center", gap: "20px" }}>
            <button onClick={() => endCall(remoteUserId)} style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#ff4b4b", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
