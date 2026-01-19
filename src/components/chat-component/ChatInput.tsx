/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  Tooltip,
  Fade,
  Stack,
  Chip,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import Picker from "emoji-picker-react";
import React, { useState, useRef, useEffect } from "react";
import io from "socket.io-client";
import toast from "react-hot-toast";

let socket: any = null;

const ChatInput = ({
  blockedbyfriend,
  input,
  setInput,
  handleSend,
  showInputEmojiPicker,
  setShowInputEmojiPicker,
  userId,
  friendId,
  handleFileUpload, // ✅ New prop to handle uploaded files
}: any) => {
  const [listening, setListening] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const recognitionRef = useRef<any>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ------------------- Socket Connect (only once) -------------------
  useEffect(() => {
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL as string, {
        transports: ["websocket"],
      });
    }
    return () => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    };
  }, []);

  // ------------------- Speech Recognition -------------------
  const initRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Your browser doesn’t support speech recognition.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev: string) => prev + (prev ? " " : "") + transcript);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    return recognition;
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      recognitionRef.current = initRecognition();
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setListening(true);
      }
    }
  };

  // ------------------- Typing Events -------------------
  const handleTyping = (value: string) => {
    setInput(value);

    if (socket && value.trim()) {
      socket.emit("typing", { from: userId, to: friendId });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("stopTyping", { from: userId, to: friendId });
      }, 2000);
    } else if (socket && !value.trim()) {
      socket.emit("stopTyping", { from: userId, to: friendId });
    }
  };

  const sendMessage = () => {
    if (!input.trim() && selectedFiles.length === 0) return;

    // ✅ Handle both message and files
    if (selectedFiles.length > 0 && handleFileUpload) {
      console.log(selectedFiles[0]?.name);
      selectedFiles.forEach(file => handleFileUpload(file));
      setSelectedFiles([]);
    }

    if (input.trim()) {
      handleSend();
      socket?.emit("stopTyping", { from: userId, to: friendId });
    }
  };

  // ------------------- File Upload -------------------
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ------------------- Render -------------------
  return (
    <Box
      sx={{
        p: 2,
        bgcolor: "white",
        borderTop: "1px solid #e0e0e0",
        flexShrink: 0,
        position: "relative",
      }}
    >
      {blockedbyfriend ? (
        <Paper
          sx={{
            p: 2,
            textAlign: "center",
            bgcolor: "grey.100",
            borderRadius: 3,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            🚫 You can’t send messages to this user.
          </Typography>
        </Paper>
      ) : (
        <>
          {/* Selected file preview */}
          {selectedFiles.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              sx={{
                mb: 1,
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              {selectedFiles.map((file, i) => (
                <Chip
                  key={i}
                  label={file.name}
                  onDelete={() => removeFile(i)}
                  color="info"
                  variant="outlined"
                />
              ))}
            </Stack>
          )}

          <Paper
            elevation={1}
            sx={{
              p: 1.2,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 1,
              boxShadow: "0px 2px 6px rgba(0,0,0,0.08)",
            }}
          >
            {/* Input field */}
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => handleTyping(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              sx={{
                "& .MuiOutlinedInput-root": { borderRadius: 8 },
                bgcolor: "#fafafa",
              }}
            />

            {/* File Upload */}
            <Tooltip title="Attach file">
              <IconButton
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  transition: "transform 0.2s",
                  "&:hover": { transform: "scale(1.1)" },
                }}
              >
                <AttachFileIcon color="action" />
              </IconButton>
            </Tooltip>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              multiple
              onChange={handleFileSelect}
              accept="image/*,video/*,.pdf,.doc,.docx,.txt"
            />

            {/* Emoji button */}
            <Tooltip title="Emoji">
              <IconButton
                onClick={() => setShowInputEmojiPicker((prev: any) => !prev)}
                sx={{
                  transition: "transform 0.2s",
                  "&:hover": { transform: "scale(1.1)" },
                }}
              >
                <EmojiEmotionsIcon color="action" />
              </IconButton>
            </Tooltip>

            {/* Mic button */}
            <Tooltip title={listening ? "Stop Mic" : "Start Mic"}>
              <IconButton
                onClick={toggleMic}
                sx={{
                  transition: "transform 0.2s",
                  "&:hover": { transform: "scale(1.1)" },
                  color: listening ? "error.main" : "action.active",
                }}
              >
                {listening ? <MicOffIcon /> : <MicIcon />}
              </IconButton>
            </Tooltip>

            {/* Send button */}
            <Tooltip title="Send">
              <IconButton
                onClick={sendMessage}
                sx={{
                  bgcolor: "primary.main",
                  color: "white",
                  "&:hover": { bgcolor: "primary.dark" },
                  p: 1.5,
                  borderRadius: "50%",
                  transition: "all 0.2s",
                }}
              >
                <SendIcon />
              </IconButton>
            </Tooltip>
          </Paper>

          {/* Emoji picker */}
          <Fade in={showInputEmojiPicker}>
            <Box
              sx={{
                position: "absolute",
                bottom: 70,
                right: 20,
                zIndex: 99,
                boxShadow: 3,
                bgcolor: "white",
                borderRadius: 2,
                p: 1,
              }}
            >
              <Picker
                onEmojiClick={(emojiData: any) =>
                  handleTyping(input + emojiData.emoji)
                }
              />
            </Box>
          </Fade>
        </>
      )}
    </Box>
  );
};

export default ChatInput;