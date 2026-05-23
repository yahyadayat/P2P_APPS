"use client";

import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from "react";
import Peer, { Instance as PeerInstance } from "simple-peer";
import { getSocket } from "@/lib/socket";

interface CallContextType {
  callUser: (id: string, type: "audio" | "video", name: string) => void;
  answerCall: () => void;
  endCall: (remoteId?: string) => void;
  receivingCall: boolean;
  callAccepted: boolean;
  callEnded: boolean;
  caller: string;
  callerName: string;
  callType: "audio" | "video";
  myVideo: React.RefObject<HTMLVideoElement | null>;
  userVideo: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  remoteUserId: string;
}

const CallContext = createContext<CallContextType | null>(null);

export const useCall = () => {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error("useCall must be used within CallProvider");
  return ctx;
};

export function CallProvider({ children, currentUserId }: { children: ReactNode; currentUserId: string | null }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [receivingCall, setReceivingCall] = useState(false);
  const [caller, setCaller] = useState("");
  const [callerName, setCallerName] = useState("");
  const [callerSignal, setCallerSignal] = useState<any>();
  const [callAccepted, setCallAccepted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [callType, setCallType] = useState<"audio" | "video">("audio");
  const [remoteUserId, setRemoteUserId] = useState(""); // The ID of the person we called or who called us

  const myVideo = useRef<HTMLVideoElement | null>(null);
  const userVideo = useRef<HTMLVideoElement | null>(null);
  const connectionRef = useRef<PeerInstance | null>(null);

  useEffect(() => {
    if (!currentUserId) return;
    
    const socket = getSocket();
    
    const handleIncomingCall = (data: any) => {
      setReceivingCall(true);
      setCaller(data.from);
      setCallerName(data.callerName);
      setCallerSignal(data.signal);
      setCallType(data.callType);
      setRemoteUserId(data.from);
      setCallEnded(false);
    };

    const handleCallEnded = () => {
      setCallEnded(true);
      if (connectionRef.current) {
        connectionRef.current.destroy();
      }
      setReceivingCall(false);
      setCallAccepted(false);
      setRemoteUserId("");
      // Cannot stop tracks easily here because `stream` from state might be stale
      // We will handle track stopping in a better way
    };

    const handleCallAccepted = (signal: any) => {
      setCallAccepted(true);
      if (connectionRef.current && !(connectionRef.current as any).destroyed) {
        try {
          connectionRef.current.signal(signal);
        } catch (e) {
          console.error("Error signaling peer", e);
        }
      }
    };

    socket.on("incoming-call", handleIncomingCall);
    socket.on("call-ended", handleCallEnded);
    socket.on("call-accepted", handleCallAccepted);

    return () => {
      socket.off("incoming-call", handleIncomingCall);
      socket.off("call-ended", handleCallEnded);
      socket.off("call-accepted", handleCallAccepted);
    };
  }, [currentUserId]);

  // Clean up media streams when call ends
  useEffect(() => {
    if (callEnded && stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [callEnded, stream]);

  const callUser = async (id: string, type: "audio" | "video", name: string) => {
    try {
      setCallEnded(false);
      setRemoteUserId(id);
      setCallType(type);
      
      const currentStream = await navigator.mediaDevices.getUserMedia({ video: type === "video", audio: true });
      setStream(currentStream);
      if (myVideo.current) {
        myVideo.current.srcObject = currentStream;
      }

      const peer = new Peer({
        initiator: true,
        trickle: false,
        stream: currentStream,
      });

      peer.on("signal", (data) => {
        const socket = getSocket();
        socket.emit("call-user", {
          userToCall: id,
          signalData: data,
          from: currentUserId,
          callerName: name,
          callType: type
        });
      });

      peer.on("stream", (userStream) => {
        if (userVideo.current) {
          userVideo.current.srcObject = userStream;
        }
      });

      connectionRef.current = peer;
    } catch (err) {
      console.error("Failed to get local stream", err);
      alert("Akses kamera atau mikrofon ditolak");
    }
  };

  const answerCall = async () => {
    try {
      setCallAccepted(true);
      const currentStream = await navigator.mediaDevices.getUserMedia({ video: callType === "video", audio: true });
      setStream(currentStream);
      if (myVideo.current) {
        myVideo.current.srcObject = currentStream;
      }

      const peer = new Peer({
        initiator: false,
        trickle: false,
        stream: currentStream,
      });

      peer.on("signal", (data) => {
        const socket = getSocket();
        socket.emit("answer-call", { signal: data, to: caller });
      });

      peer.on("stream", (userStream) => {
        if (userVideo.current) {
          userVideo.current.srcObject = userStream;
        }
      });

      if (!(peer as any).destroyed) {
        try {
          peer.signal(callerSignal);
        } catch(e) {
          console.error("Error signaling caller", e);
        }
      }
      connectionRef.current = peer;
    } catch (err) {
      console.error("Failed to answer call", err);
    }
  };

  const endCall = (remoteId?: string) => {
    setCallEnded(true);
    if (connectionRef.current) {
      connectionRef.current.destroy();
    }
    const socket = getSocket();
    socket.emit("end-call", { to: remoteId || remoteUserId });
    
    setReceivingCall(false);
    setCallAccepted(false);
    setRemoteUserId("");
  };

  return (
    <CallContext.Provider value={{
      callUser,
      answerCall,
      endCall,
      receivingCall,
      callAccepted,
      callEnded,
      caller,
      callerName,
      callType,
      myVideo,
      userVideo,
      stream,
      remoteUserId,
    }}>
      {children}
    </CallContext.Provider>
  );
}
