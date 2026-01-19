/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import {
  Button,
  IconButton,
  Typography,
  Avatar,
  Dialog,
  DialogContent,
  Stack,
  CircularProgress,
  Tooltip,
  Paper,
} from "@mui/material";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import PhoneIcon from "@mui/icons-material/Phone";
import CloseIcon from "@mui/icons-material/Close";
import { motion, AnimatePresence } from "framer-motion";

let socket: any = null;

interface VoiceCallProps {
  userId: number;
  friendId: number;
  friendName?: string;
  friendAvatar?: string;
  open?: boolean;
  setOpen?: (val: boolean) => void;
}

export default function VoiceCall({
  userId,
  friendId,
  friendName = "Friend",
  friendAvatar,
  open,
  setOpen,
}: VoiceCallProps) {
  const localAudioRef = useRef<HTMLAudioElement>(null);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const [incomingCall, setIncomingCall] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [incomingOffer, setIncomingOffer] = useState<any>(null);
  const [openModal, setOpenModal] = useState(open);
  const [socketConnected, setSocketConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  // ===============================
  // SOCKET INITIALIZATION & HANDLERS
  // ===============================
  useEffect(() => {
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL as string, {
        transports: ["websocket"],
      });

      socket.on("connect", () => {
        socket.emit("userOnline", userId);
        setSocketConnected(true);
      });
    }

    socket.on("incomingCall", ({ from, offer }: any) => {
      if (from === friendId) {
        setIncomingOffer(offer);
        setIncomingCall(true);
        setOpenModal(true);
      }
    });

    socket.on("callAccepted", async ({ answer }: any) => {
      try {
        await pcRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
        setCallActive(true);
        setConnecting(false);
      } catch (error) {
        console.error("Error setting remote description:", error);
      }
    });

    socket.on("iceCandidate", async ({ candidate }: any) => {
      try {
        if (candidate) {
          await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch (err) {
        console.error("Error adding ICE candidate", err);
      }
    });

    socket.on("callEnded", handleCallEndEvent);
    socket.on("callRejected", handleCallRejectedEvent);

    return () => {
      socket.off("incomingCall");
      socket.off("callAccepted");
      socket.off("iceCandidate");
      socket.off("callEnded", handleCallEndEvent);
      socket.off("callRejected", handleCallRejectedEvent);
      socket.disconnect();
      socket = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [friendId, userId]);

  // ===============================
  // CLEANUP HELPERS
  // ===============================
  const cleanupMedia = () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
  };

  const handleCallEndEvent = () => endCall(false);
  const handleCallRejectedEvent = () => {
    endCall(false);
    alert(`${friendName} rejected your call.`);
  };

  // ===============================
  // CALL FUNCTIONS
  // ===============================
  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      if (localAudioRef.current) localAudioRef.current.srcObject = stream;
    } catch (err) {
      console.error("Microphone access denied:", err);
    }
  };

  const startCall = async () => {
    if (!socketConnected) return alert("Connecting... Please wait.");

    await startLocalStream();

    const pc = new RTCPeerConnection();
    pcRef.current = pc;

    localStreamRef.current?.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current!));

    pc.ontrack = (e) => {
      if (remoteAudioRef.current) remoteAudioRef.current.srcObject = e.streams[0];
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit("iceCandidate", { to: friendId, candidate: e.candidate });
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit("startCall", { to: friendId, offer });

    setOpenModal(true);
    setConnecting(true);
  };

  const acceptCall = async () => {
    await startLocalStream();

    const pc = new RTCPeerConnection();
    pcRef.current = pc;

    localStreamRef.current?.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current!));

    pc.ontrack = (e) => {
      if (remoteAudioRef.current) remoteAudioRef.current.srcObject = e.streams[0];
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit("iceCandidate", { to: friendId, candidate: e.candidate });
    };

    await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("acceptCall", { to: friendId, answer });

    setIncomingCall(false);
    setCallActive(true);
  };

  const rejectCall = () => {
    socket.emit("rejectCall", { to: friendId });
    endCall(false);
  };

  const endCall = (emit = true) => {
    cleanupMedia();
    setCallActive(false);
    setIncomingCall(false);
    setIncomingOffer(null);
    setConnecting(false);
    setOpenModal(false);
    setOpen?.(false);
    if (emit) socket.emit("endCall", { to: friendId });
  };

  const toggleMute = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach((track) => (track.enabled = !track.enabled));
    setMuted((prev) => !prev);
  };

  // ===============================
  // UI
  // ===============================
  return (
    <>
      <AnimatePresence>
        {openModal && (
          <Dialog
            open={openModal}
            onClose={() => endCall()}
            PaperProps={{
              sx: {
                width: "100%",
                maxWidth: 420,
                borderRadius: 6,
                overflow: "hidden",
                background: "rgba(17, 25, 40, 0.85)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "white",
                textAlign: "center",
                p: 3,
              },
            }}
          >
            <DialogContent sx={{ p: 0 }}>
              <Stack alignItems="center" spacing={3}>
                <motion.div
                  animate={{
                    boxShadow: callActive
                      ? "0 0 30px rgba(34,197,94,0.5)"
                      : "0 0 30px rgba(59,130,246,0.5)",
                    scale: callActive ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatType: "mirror" }}
                >
                  <Avatar
                    src={friendAvatar}
                    sx={{
                      width: 120,
                      height: 120,
                      border: "3px solid rgba(255,255,255,0.3)",
                      fontSize: 40,
                      bgcolor: "#1e3a8a",
                    }}
                  >
                    {friendName[0]}
                  </Avatar>
                </motion.div>

                <Typography variant="h5" fontWeight={600}>
                  {friendName}
                </Typography>

                <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.7)" }}>
                  {callActive
                    ? "🔊 Connected"
                    : incomingCall
                    ? "📞 Incoming Voice Call..."
                    : connecting
                    ? "Connecting..."
                    : "Start a voice call"}
                </Typography>

                {connecting && <CircularProgress size={34} sx={{ mt: 2, color: "#3b82f6" }} />}

                <Stack direction="row" spacing={2} justifyContent="center" mt={2}>
                  {callActive ? (
                    <>
                      <Tooltip title={muted ? "Unmute" : "Mute"}>
                        <IconButton
                          onClick={toggleMute}
                          sx={{
                            bgcolor: muted ? "grey.700" : "success.main",
                            color: "white",
                            "&:hover": { bgcolor: muted ? "grey.600" : "success.dark" },
                          }}
                        >
                          {muted ? <MicOffIcon /> : <MicIcon />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="End Call">
                        <IconButton
                          onClick={() => endCall()}
                          sx={{
                            bgcolor: "error.main",
                            color: "white",
                            "&:hover": { bgcolor: "error.dark" },
                          }}
                        >
                          <CallEndIcon />
                        </IconButton>
                      </Tooltip>
                    </>
                  ) : incomingCall ? (
                    <>
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<PhoneIcon />}
                        onClick={acceptCall}
                        sx={{ px: 3, py: 1, borderRadius: 3, fontWeight: 600 }}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        startIcon={<CloseIcon />}
                        onClick={rejectCall}
                        sx={{ px: 3, py: 1, borderRadius: 3, fontWeight: 600 }}
                      >
                        Reject
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<PhoneIcon />}
                      fullWidth
                      disabled={!socketConnected}
                      onClick={startCall}
                      sx={{
                        py: 1.5,
                        fontWeight: 600,
                        borderRadius: 3,
                        background: "linear-gradient(90deg, #2563eb, #3b82f6, #2563eb)",
                        backgroundSize: "200% 200%",
                        animation: "gradientMove 3s ease infinite",
                        "@keyframes gradientMove": {
                          "0%": { backgroundPosition: "0% 50%" },
                          "50%": { backgroundPosition: "100% 50%" },
                          "100%": { backgroundPosition: "0% 50%" },
                        },
                      }}
                    >
                      {socketConnected ? "Start Call" : "Connecting..."}
                    </Button>
                  )}
                </Stack>

                <audio ref={localAudioRef} autoPlay muted />
                <audio ref={remoteAudioRef} autoPlay />
              </Stack>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {callActive && (
        <Paper
          elevation={10}
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            px: 2.5,
            py: 1.5,
            borderRadius: 4,
            bgcolor: "rgba(17,25,40,0.8)",
            backdropFilter: "blur(10px)",
            color: "white",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
          onClick={() => setOpenModal(true)}
        >
          <Avatar src={friendAvatar} sx={{ width: 42, height: 42 }}>
            {friendName[0]}
          </Avatar>
          <Stack spacing={0}>
            <Typography fontWeight={600}>{friendName}</Typography>
            <Typography variant="body2" sx={{ color: "gray.300" }}>
              In call
            </Typography>
          </Stack>
          <IconButton
            onClick={() => endCall()}
            sx={{
              ml: 1,
              bgcolor: "error.main",
              color: "white",
              "&:hover": { bgcolor: "error.dark" },
            }}
          >
            <CallEndIcon fontSize="small" />
          </IconButton>
        </Paper>
      )}
    </>
  );
}
