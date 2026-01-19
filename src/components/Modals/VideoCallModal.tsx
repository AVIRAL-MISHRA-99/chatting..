/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  Stack,
  Typography,
  Avatar,
  Button,
  IconButton,
  Paper,
  Tooltip,
  Box,
  CircularProgress,
} from "@mui/material";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import io from "socket.io-client";

let socket: any;

interface VideoCallModalProps {
  userId: number;
  friendId: number;
  friendName: string;
  friendAvatar?: string;
  videoOpen: boolean;
  onClose?: () => void;
}

export default function VideoCallModal({
  userId,
  friendId,
  friendName,
  friendAvatar,
  videoOpen,
  onClose,
}: VideoCallModalProps) {
  const [open, setOpen] = useState(videoOpen);
  const [incomingCall, setIncomingCall] = useState(false);
  const [calling, setCalling] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [callerId, setCallerId] = useState<number | null>(null);
  const [readyToCall, setReadyToCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

  // ===== SOCKET SETUP =====
  useEffect(() => {
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, { transports: ["websocket"] });
    }

    socket.emit("userOnline", userId);

    socket.off("incomingVideoCall").on("incomingVideoCall", (data: any) => {
      if (data.receiverId === userId) {
        setCallerId(data.callerId);
        setIncomingCall(true);
        setOpen(true);
      }
    });

    socket.off("videoCallAccepted").on("videoCallAccepted", async (data: any) => {
      if (data.callerId === userId) {
        setCalling(false);
        startWebRTC(true);
      }
    });

    socket.off("videoCallRejected").on("videoCallRejected", () => {
      setCalling(false);
      resetState();
    });

    socket.off("videoCallOffer").on("videoCallOffer", async (data: any) => {
      if (data.to === userId) await handleOffer(data.offer, data.from);
    });

    socket.off("videoCallAnswer").on("videoCallAnswer", async (data: any) => {
      if (data.to === userId && data.answer) {
        await peerConnection.current?.setRemoteDescription(data.answer);
        // Apply pending candidates safely
        for (const c of pendingCandidates.current) {
          await peerConnection.current?.addIceCandidate(c);
        }
        pendingCandidates.current = [];
      }
    });

    socket.off("videoCallCandidate").on("videoCallCandidate", async (data: any) => {
      if (data.to === userId && data.candidate) {
        if (peerConnection.current?.remoteDescription) {
          await peerConnection.current.addIceCandidate(data.candidate);
        } else {
          pendingCandidates.current.push(data.candidate);
        }
      }
    });

    socket.off("videoCallEnded").on("videoCallEnded", endCall);

    return () => {
      socket.off("incomingVideoCall");
      socket.off("videoCallAccepted");
      socket.off("videoCallRejected");
      socket.off("videoCallOffer");
      socket.off("videoCallAnswer");
      socket.off("videoCallCandidate");
      socket.off("videoCallEnded");
    };
  }, [userId]);

  useEffect(() => {
    if (videoOpen) {
      setReadyToCall(true);
      setOpen(true);
    }
  }, [videoOpen]);

  // ===== START CALL =====
  const startCall = () => {
    setReadyToCall(false);
    setCalling(true);
    socket.emit("initiateVideoCall", {
      callerId: userId,
      receiverId: friendId,
      callerName: "You",
      callerAvatar: friendAvatar,
    });
  };

  // ===== ACCEPT / REJECT =====
  const acceptCall = () => {
    if (!callerId) return;
    socket.emit("acceptVideoCall", { callerId, receiverId: userId });
    setIncomingCall(false);
    startWebRTC(false);
  };

  const rejectCall = () => {
    if (!callerId) return;
    socket.emit("rejectVideoCall", { callerId, receiverId: userId });
    resetState();
  };

  // ===== END CALL =====
  const endCall = () => {
    socket.emit("endVideoCall", { callerId: userId, receiverId: friendId });
    resetState();
  };

  // ===== RESET =====
  const resetState = () => {
    if (peerConnection.current) {
      peerConnection.current.ontrack = null;
      peerConnection.current.onicecandidate = null;
      peerConnection.current.close();
      peerConnection.current = null;
    }

    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    remoteStreamRef.current = null;

    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;

    setOpen(false);
    setCalling(false);
    setIncomingCall(false);
    setInCall(false);
    setCallerId(null);
    setReadyToCall(false);
    setMuted(false);
    setVideoOff(false);

    onClose?.();
  };

  // ===== WEBRTC =====
  const startWebRTC = async (isCaller: boolean) => {
    setInCall(true);

    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peerConnection.current = pc;

    const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStreamRef.current = localStream;
    if (localVideoRef.current) localVideoRef.current.srcObject = localStream;
    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

    const remoteStream = new MediaStream();
    remoteStreamRef.current = remoteStream;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;

    // 🔥 Critical fix: ensure remote stream updates even if late
    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        if (!remoteStream.getTracks().includes(track)) {
          remoteStream.addTrack(track);
        }
      });
      if (remoteVideoRef.current && !remoteVideoRef.current.srcObject) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("videoCallCandidate", {
          candidate: event.candidate,
          to: isCaller ? friendId : callerId,
        });
      }
    };

    if (isCaller) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("videoCallOffer", { offer, to: friendId, from: userId });
    }
  };

  const handleOffer = async (offer: any, from: number) => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peerConnection.current = pc;

    const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStreamRef.current = localStream;
    if (localVideoRef.current) localVideoRef.current.srcObject = localStream;
    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

    const remoteStream = new MediaStream();
    remoteStreamRef.current = remoteStream;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;

    pc.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        if (!remoteStream.getTracks().includes(track)) remoteStream.addTrack(track);
      });
      if (remoteVideoRef.current && !remoteVideoRef.current.srcObject) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate)
        socket.emit("videoCallCandidate", { candidate: event.candidate, to: from });
    };

    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("videoCallAnswer", { answer, to: from, from: userId });

    for (const c of pendingCandidates.current) await pc.addIceCandidate(c);
    pendingCandidates.current = [];

    setInCall(true);
  };

  // ===== TOGGLES =====
  const toggleMute = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach((track) => (track.enabled = !track.enabled));
    setMuted((prev) => !prev);
  };

  const toggleVideo = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getVideoTracks().forEach((track) => (track.enabled = !track.enabled));
    setVideoOff((prev) => !prev);
  };

  // ===== UI =====
  return (
    <Dialog open={open} fullScreen>
      <DialogContent sx={{ p: 0, bgcolor: "#000", position: "relative" }}>
        {/* WAITING SCREENS */}
        {!inCall && (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={3}
            sx={{
              height: "100vh",
              background: "radial-gradient(circle at top, #0f172a 0%, #020617 80%)",
              color: "white",
            }}
          >
            <Avatar
              src={friendAvatar}
              sx={{
                width: 110,
                height: 110,
                border: "3px solid #3b82f6",
                boxShadow: "0 0 20px rgba(59,130,246,0.6)",
              }}
            />
            <Typography variant="h4" fontWeight={600}>
              {friendName}
            </Typography>

            {readyToCall && <Typography>Ready to start a video call?</Typography>}
            {incomingCall && <Typography color="info.light">Incoming Video Call...</Typography>}
            {calling && (
              <>
                <CircularProgress color="info" />
                <Typography>Calling...</Typography>
              </>
            )}

            <Stack direction="row" spacing={2} mt={3}>
              {readyToCall && (
                <Button variant="contained" color="primary" onClick={startCall}>
                  Start Call
                </Button>
              )}
              {incomingCall && (
                <>
                  <Button variant="contained" color="success" onClick={acceptCall}>
                    Accept
                  </Button>
                  <Button variant="contained" color="error" onClick={rejectCall}>
                    Reject
                  </Button>
                </>
              )}
              {calling && (
                <Button variant="contained" color="error" onClick={endCall}>
                  Cancel
                </Button>
              )}
            </Stack>
          </Stack>
        )}

        {/* ACTIVE CALL */}
        {inCall && (
          <>
            <Box sx={{ position: "absolute", inset: 0, bgcolor: "#000" }}>
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{
                  width: "100%",
                  height: "100vh",
                  objectFit: "cover",
                  backgroundColor: "#000",
                  transition: "opacity 0.4s",
                }}
              />
            </Box>

            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{
                position: "absolute",
                bottom: 30,
                right: 30,
                width: 220,
                height: 160,
                borderRadius: 16,
                border: "2px solid #fff",
                backgroundColor: "#111",
                boxShadow: "0 0 12px rgba(255,255,255,0.2)",
                transform: "scaleX(-1)",
              }}
            />

            <Paper
              sx={{
                position: "absolute",
                bottom: 25,
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                gap: 2,
                bgcolor: "rgba(0,0,0,0.55)",
                p: 1.2,
                borderRadius: 10,
                backdropFilter: "blur(10px)",
              }}
            >
              <Tooltip title={muted ? "Unmute" : "Mute"}>
                <IconButton onClick={toggleMute} sx={{ color: "white" }}>
                  {muted ? <MicOffIcon /> : <MicIcon />}
                </IconButton>
              </Tooltip>

              <Tooltip title={videoOff ? "Turn Video On" : "Turn Video Off"}>
                <IconButton onClick={toggleVideo} sx={{ color: "white" }}>
                  {videoOff ? <VideocamOffIcon /> : <VideocamIcon />}
                </IconButton>
              </Tooltip>

              <Tooltip title="End Call">
                <IconButton
                  onClick={endCall}
                  sx={{
                    color: "white",
                    bgcolor: "error.main",
                    "&:hover": { bgcolor: "error.dark" },
                  }}
                >
                  <CallEndIcon />
                </IconButton>
              </Tooltip>
            </Paper>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}