/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Stack,
  Avatar,
  Box,
  Typography,
  LinearProgress,
  Paper,
} from "@mui/material";
import { useState, useEffect, useRef, JSX } from "react";
import io from "socket.io-client";
import { useSession } from "next-auth/react";
import { decryptMessage, encryptMessage } from "../authentication/encrpytMessage";
import ChatHeader from "./ChatHeader";
import axios from "axios";
import Loader from "../common/Loader";
import SelectFile from "./SelectFile";
import dayjs from "dayjs";
import DateHeader from "../chat-component/DateHeader";
import MessageTimestamp from "../chat-component/MessageTimestamp";
import ReactionPicker from "../chat-component/ReactionPicker";
import { API_ENDPOINTS } from "@/utils/apiEndpoint";
import { Friend } from "@/interfaces/Friend";
import AnimatedEmoji from "../chat-component/AnimatedEmoji";
import MessageReactions from "../chat-component/MessageReactions";
import ReactionIcons from "../chat-component/ReactionIcons";
import ChatInput from "../chat-component/ChatInput";
import imageCompression from "browser-image-compression";
import { Description } from "@mui/icons-material";
import PdfPreviewModal from "../chat-component/PdfPreviewModal";

interface Message {
  starredBy: any[];
  id: number;
  content: string;
  senderId: number;
  chatId: number;
  type?: "text" | "file"; // 👈 add type
  fileUrl?: string; // 👈 optional file URL
  fileName?: string; // 👈 original name
  fileSize?: number;
  status?: "SENT" | "DELIVERED" | "READ";
  createdAt?: string;
  sender?: { id: number; fullName: string; avatarUrl?: string };
  reactions?: { userId: number; emoji: string; userName: string }[];
}


interface Chat {
  id: number;
  members: { userId: number }[];
}

interface ChatSectionProps {
  friend: Friend | null;
}

let socket: any = null;

function renderWithLink(text: string): JSX.Element {
  // Match URLs (http(s) or www.)
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Use exec loop instead of split/replace to avoid TS unreachable code issues
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(text)) !== null) {
    const url = match[0];
    const startIndex = match.index;

    // Add plain text before the URL
    if (lastIndex < startIndex) {
      parts.push(<span key={lastIndex}>{text.slice(lastIndex, startIndex)}</span>);
    }

    // Add clickable URL
    const href = url.startsWith("http") ? url : `https://${url}`;
    parts.push(
      <a
        key={startIndex}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "#C6FF00", textDecoration: "underline" }}
      >
        {url}
      </a>
    );

    lastIndex = startIndex + url.length;
  }

  // Add remaining text after the last link
  if (lastIndex < text.length) {
    parts.push(<span key={lastIndex}>{text.slice(lastIndex)}</span>);
  }

  return <>{parts}</>;
}


export default function ChatSection({ friend }: ChatSectionProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<number | null>(null);
  const [showInputEmojiPicker, setShowInputEmojiPicker] = useState(false);
  const [animatedReaction, setAnimatedReaction] = useState<{ msgId: number; emoji: string } | null>(null);
  const [blockedbyfriend, setBlockedByFriend] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  const [pickerCoords, setPickerCoords] = useState<{ top: number; left: number } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const reactionPickerRef = useRef<HTMLDivElement | null>(null);

  const { data: session } = useSession();
  const userId = Number(session?.user?.id);
  const userName = session?.user?.name || "You";

  useEffect(() => {
    if (!socket) {
      socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, { transports: ["websocket"] });
    }
  }, []);

  // -------------------- BLOCKED STATUS (REAL TIME) --------------------
useEffect(() => {
  if (!friend || !socket) return;

  // Ask server for current block status
  socket.emit("checkBlocked", { userId, friendId: friend.id });

  // Handle block status response
  const handleBlockedStatus = ({ youBlocked, blockedByFriend }: any) => {
    setBlockedByFriend(blockedByFriend); // true if they blocked you
  };

  const handleYouWereBlocked = ({ by }: any) => {
    if (by === friend.id) setBlockedByFriend(true);
  };
  const handleYouWereUnblocked = ({ by }: any) => {
    if (by === friend.id) setBlockedByFriend(false);
  };

  socket.on("blockedStatus", handleBlockedStatus);
  socket.on("youWereBlocked", handleYouWereBlocked);
  socket.on("youWereUnblocked", handleYouWereUnblocked);

  return () => {
    socket.off("blockedStatus", handleBlockedStatus);
    socket.off("youWereBlocked", handleYouWereBlocked);
    socket.off("youWereUnblocked", handleYouWereUnblocked);
  };
}, [friend, socket, userId]);


  // -------------------- OUTSIDE CLICK (close pickers) --------------------
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (reactionPickerRef.current && !reactionPickerRef.current.contains(target)) {
        setActiveReactionMsgId(null);
      }

      const inputPickerEl = document.getElementById("input-emoji-picker");
      if (inputPickerEl && !inputPickerEl.contains(target)) {
        setShowInputEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // -------------------- SOCKET INIT --------------------
  useEffect(() => {
    if (!userId) return;

    if (!socket) {
      socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, { transports: ["websocket"] });
    }

    socket.emit("userOnline", userId);

    const handleNewMessage = (msg: Message) => {
      if (!chat || msg.chatId === chat.id) {
        const decryptedMsg = { ...msg, content: decryptMessage(msg.content) };
        setMessages((prev) => [...prev, decryptedMsg]);
        if (msg.senderId !== userId) {
          socket?.emit("markDelivered", { messageId: msg.id });
          socket?.emit("markRead", { chatId: msg.chatId, readerId: userId });
        }
      }
    };

    const handleMessageStatus = ({
      messageId,
      status,
    }: {
      messageId: number;
      status: "SENT" | "DELIVERED" | "READ";
    }) => {
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, status } : m)));
    };

    const handleReactionAdded = ({
      messageId,
      userId: rUserId,
      emoji,
      user,
    }: {
      messageId: number;
      userId: number;
      emoji: string;
      user: { id: number; fullName: string };
    }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                reactions: [
                  ...(m.reactions?.filter((r) => r.userId !== rUserId) || []),
                  { userId: rUserId, emoji, userName: user.fullName },
                ],
              }
            : m
        )
      );

      if (rUserId === userId) {
        setAnimatedReaction({ msgId: messageId, emoji });
        setTimeout(() => setAnimatedReaction(null), 800);
      }
    };

    const handleReactionRemoved = ({
      messageId,
      userId: rUserId,
    }: {
      messageId: number;
      userId: number;
    }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, reactions: m.reactions?.filter((r) => r.userId !== rUserId) } : m
        )
      );
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageStatus", handleMessageStatus);
    socket.on("reactionAdded", handleReactionAdded);
    socket.on("reactionRemoved", handleReactionRemoved);

    return () => {
      socket?.off("newMessage", handleNewMessage);
      socket?.off("messageStatus", handleMessageStatus);
      socket?.off("reactionAdded", handleReactionAdded);
      socket?.off("reactionRemoved", handleReactionRemoved);
    };
  }, [userId, chat?.id]);

  // -------------------- FETCH MESSAGES --------------------
  useEffect(() => {
    if (!friend || !userId) return;

    const fetchMessages = async () => {
      try {
        setLoading(true);
        const res = await axios.get(API_ENDPOINTS.FETCH_MESSAGE(userId, friend.id));
        const data = res.data;

        if (data?.chat) {
          setChat(data.chat);
          socket?.emit("joinChat", data.chat.id);
          socket?.emit("markRead", { chatId: data.chat.id, readerId: userId });
        }

        const messagesArray: Message[] = Array.isArray(data?.messages)
          ? data.messages.map((msg: any) => ({
              ...msg,
              content: msg.content ? decryptMessage(msg.content) : msg.content,
              reactions: msg.reactions?.map((r: any) => ({
                userId: r.userId,
                emoji: r.emoji,
                userName: r.user?.fullName || "Unknown",
              })),
            }))
          : [];

        setMessages(messagesArray);

        messagesArray.forEach((msg) => {
          if (msg.senderId !== userId && msg.status === "SENT") {
            socket?.emit("markDelivered", { messageId: msg.id });
          }
        });
      } catch (err) {
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [friend, userId]);

  // -------------------- AUTO SCROLL --------------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // -------------------- SEND MESSAGE --------------------
  const handleSend = () => {
    if (!input.trim() || !friend || !userId) return;

    const payload = {
      senderId: userId,
      receiverId: friend.id,
      chatId: chat?.id,
      content: encryptMessage(input.trim()),
    };

    socket?.emit("sendMessage", payload);
    setInput("");
    setShowInputEmojiPicker(false);
  };

  // -------------------- TOGGLE REACTION --------------------
  const toggleReaction = (msg: Message, emoji: string) => {
    const alreadyReacted = msg.reactions?.some((r) => r.userId === userId && r.emoji === emoji);

    if (alreadyReacted) {
      socket?.emit("removeReaction", { messageId: msg.id, userId });
    } else {
      socket?.emit("addReaction", {
        messageId: msg.id,
        userId,
        emoji,
        user: { id: userId, fullName: userName },
      });

      setAnimatedReaction({ msgId: msg.id, emoji });
      setTimeout(() => setAnimatedReaction(null), 800);
    }

    // close picker after reacting
    setActiveReactionMsgId(null);
  };

  useEffect(() => {
  if (!socket || !chat || !userId) return;

  const handleDeleteAllChats = ({ userId: deletedFor, friendId }: any) => {
    if (deletedFor === userId && friend?.id === friendId) {
      // Remove all messages for this user from state
      setMessages([]);
    }
  };

  socket.on("deleteAllChats", handleDeleteAllChats);

  return () => {
    socket.off("deleteAllChats", handleDeleteAllChats);
  };
}, [socket, chat, userId, friend]);

const handleFileUpload = async (file: File) => {
  if (!file || !friend || !userId) return;

  const tempMessageId = Date.now();
  const tempMessage = {
    id: tempMessageId,
    senderId: userId,
    receiverId: friend.id,
    chatId: chat?.id,
    type: "file",
    fileName: file.name,
    fileSize: file.size,
    status: "uploading",
    progress: 0,
    content: encryptMessage(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`),
  };

  socket?.emit("newTempMessage", tempMessage);

  try {
    let uploadFile = file;

    // 🧠 1️⃣ Compress only if it's an image and larger than 1MB
    if (file.type.startsWith("image/") && file.size > 1024 * 1024) {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);
      console.log(
        `🗜️ Compressed: ${(file.size / 1024 / 1024).toFixed(2)}MB → ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`
      );
      uploadFile = compressedFile;
    }

    // 🧩 2️⃣ Detect Cloudinary resource type
    const fileExt = file.name.split(".").pop()?.toLowerCase();
    const isImage = ["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(fileExt || "");
    const isVideo = ["mp4", "mov", "avi", "mkv", "webm"].includes(fileExt || "");
    const resourceType = isImage ? "image" : isVideo ? "video" : "raw";

    // 🧾 3️⃣ Prepare FormData
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("upload_preset", "chatx_unsigned");

    // 🚀 4️⃣ Upload with progress tracking
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100);
        socket?.emit("uploadProgress", { tempMessageId, progress });
      }
    };

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`);

    const uploadPromise = new Promise((resolve, reject) => {
      xhr.onload = () => {
        if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
        else reject(new Error(`Upload failed with status ${xhr.status}`));
      };
      xhr.onerror = () => reject(new Error("Network error"));
    });

    xhr.send(formData);

    const data: any = await uploadPromise;
    if (!data.secure_url) throw new Error("No URL returned from Cloudinary");

    const fileUrl = data.secure_url;

    // 💬 5️⃣ Final message
    const finalMessage = {
      senderId: userId,
      receiverId: friend.id,
      chatId: chat?.id,
      type: "file",
      fileUrl,
      fileName: file.name,
      fileSize: uploadFile.size,
      content: encryptMessage(`${file.name} (${(uploadFile.size / 1024).toFixed(1)} KB)`),
    };

    socket?.emit("sendMessage", { tempMessageId, ...finalMessage });
  } catch (err) {
    console.error("❌ File upload failed:", err);
    socket?.emit("uploadFailed", { tempMessageId });
  }
};

  // -------------------- HANDLE REACTION PICKER (supports both MouseEvent & anchor element) --------------------
  const handleReactionPicker = (msgId: number, secondArg: any) => {
    // Determine anchor element
    let anchorEl: HTMLButtonElement | null = null;
    if (!secondArg) {
      return;
    }
    // if user passed an HTML element (buttonRef.current)
    if (secondArg instanceof HTMLElement) {
      anchorEl = secondArg as HTMLButtonElement;
    } else if (secondArg.currentTarget) {
      // if passed a MouseEvent
      anchorEl = secondArg.currentTarget as HTMLButtonElement;
    } else if (secondArg.target && (secondArg.target as HTMLElement).closest) {
      // last resort
      anchorEl = (secondArg.target as HTMLElement).closest("button") as HTMLButtonElement | null;
    }

    if (!anchorEl) {
      return;
    }

    const rect = anchorEl.getBoundingClientRect();
    const pickerWidth = 220;
    const pickerHeight = 80; // two rows of emojis
    const margin = 8;

    // Try to place above, centered horizontally to the button center
    let top = rect.top - pickerHeight - margin;
    let left = rect.left + rect.width / 2 - pickerWidth / 2;

    // Keep inside viewport horizontally
    if (left + pickerWidth > window.innerWidth) left = window.innerWidth - pickerWidth - margin;
    if (left < margin) left = margin;

    // If not enough space above, show below
    if (top < 0) {
      top = rect.bottom + margin;
    }

    // toggle behavior: if same msg clicked, close it
    setActiveReactionMsgId((prev) => {
      const next = prev === msgId ? null : msgId;
      // if opening a picker, close input picker
      if (next !== null) setShowInputEmojiPicker(false);
      return next;
    });

    setPickerCoords({ top, left });
  };

  useEffect(() => {
  if (!socket) return;

  const handleMessageStarred = ({ messageId, userId: rUserId }: any) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, starredBy: [...(m.starredBy || []), rUserId] }
          : m
      )
    );
  };

  const handleMessageUnstarred = ({ messageId, userId: rUserId }: any) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, starredBy: (m.starredBy || []).filter((id) => id !== rUserId) }
          : m
      )
    );
  };

  socket.on("messageStarred", handleMessageStarred);
  socket.on("messageUnstarred", handleMessageUnstarred);

  return () => {
    socket.off("messageStarred", handleMessageStarred);
    socket.off("messageUnstarred", handleMessageUnstarred);
  };
}, [socket]);

  const renderMessageContent = (msg: Message, isMe: boolean) => {
  if (msg.fileUrl) {
    const fileExt = msg.fileUrl?.split(".").pop()?.toLowerCase();
    const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(fileExt || "");

    return (
      <Paper
        elevation={1}
        sx={{
          p: 1.5,
          borderRadius: 3,
          backgroundColor: msg.senderId === userId ? "#e3f2fd" : "#f9f9f9",
          maxWidth: 260,
          overflow: "hidden",
        }}
      >
        {isImage ? (
          <Box
            sx={{
              position: "relative",
              borderRadius: 2,
              overflow: "hidden",
              cursor: "pointer",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              "&:hover": {
                transform: "scale(1.02)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              },
            }}
          >
            <img
              src={msg.fileUrl}
              alt={msg.fileName}
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                borderRadius: "10px",
              }}
            />
          </Box>
        ) : (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.2}
            sx={{
              p: 1,
              borderRadius: 2,
              backgroundColor: "#fafafa",
              border: "1px solid #e0e0e0",
              cursor: "pointer",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "#f1f1f1",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              },
            }}
            onClick={() => window.open(msg.fileUrl, "_blank")}
          >
            <Description sx={{ color: "#1976d2" }} />
            <Box sx={{ minWidth: 0 }}>
              <PdfPreviewModal
              open={pdfOpen}
              onClose={() => setPdfOpen(false)}
              fileUrl={msg.fileUrl}
              fileName={msg.content}
            />
            </Box>
          </Stack>
        )}
      </Paper>
    );
  }

  // 🧠 Regular text message
  return (
    <Typography
      sx={{
        lineHeight: 1.4,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        color: isMe ? "white" : "text.primary",
      }}
    >
      {renderWithLink(msg.content)}
    </Typography>
  );
};

  const handleToggleStar = (msg: any) => {
  if (!socket || !userId) return;
  socket.emit("toggleStarMessage", { messageId: msg.id, userId });
};


  if (!friend) return <SelectFile />;

  return (
    <Stack flex={1} sx={{ height: "100%", bgcolor: "#f0f2f5" }}>
      <ChatHeader friend={friend} />

      {loading ? (
        <Loader text="Fetching Messages...
        " />
      ) : (
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: 3,
            py: 2,
            display: "flex",
            flexDirection: "column",
            "&::-webkit-scrollbar": { width: 6 },
            "&::-webkit-scrollbar-thumb": { backgroundColor: "#c1c1c1", borderRadius: 3 },
          }}
        >
          {messages.map((msg, index) => {
            const isMe = msg.senderId === userId;
            const prevMsg = messages[index - 1];
            const showDateHeader = !prevMsg || !dayjs(msg.createdAt).isSame(prevMsg.createdAt, "day");

            let statusIcon;
            if (isMe) {
              if (msg.status === "SENT") statusIcon = "✔";
              if (msg.status === "DELIVERED") statusIcon = "✔✔";
              if (msg.status === "READ") statusIcon = <span style={{ color: "blue" }}>✔✔</span>;
            }

            return (
              <div key={msg.id} style={{ position: "relative" }}>
                {showDateHeader && <DateHeader msg={msg} />}

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: isMe ? "row-reverse" : "row",
                    alignItems: "flex-end",
                    mb: 3,
                    px: 1,
                  }}
                >
                  {!isMe && (
                    <Avatar src={friend.avatarUrl || undefined} sx={{ width: 32, height: 32, mr: isMe ? 0 : 1 }}>
                      {friend.fullName[0]}
                    </Avatar>
                  )}

                  {isMe && (
                    <Avatar src={session?.user?.avatarUrl || undefined} sx={{ width: 32, height: 32, ml: isMe ? 1 : 0}}>
                    </Avatar>
                  )}

                  <Box sx={{ position: "relative", maxWidth: "75%" }}>
                    {/* Animated reaction pop */}
                    {animatedReaction?.msgId === msg.id && (
                      <AnimatedEmoji isMe={isMe} animatedReaction={animatedReaction} />
                    )}

                    <Box
                      sx={{
                        bgcolor: isMe ? "primary.main" : "grey.200",
                        color: isMe ? "white" : "black",
                        px: 2,
                        py: 1.2,
                        borderRadius: 2,
                        borderTopLeftRadius: isMe ? 12 : 4,
                        borderTopRightRadius: isMe ? 4 : 12,
                        boxShadow: 1,
                        wordBreak: "break-word",
                        fontSize: "0.95rem",
                      }}
                    >

                      <Box
                       onClick={() => handleToggleStar(msg)}
                       sx={{
                        position: "absolute",
                        top: -10,
                        left: -10,
                        cursor: "pointer",
                        color: msg.starredBy?.includes(userId) ? "#FFD700" : "#C0C0C0", // Gold if starred, grey otherwise
                        fontSize: 20,
                        transition: "all 0.25s ease-in-out",
                        boxShadow: msg.starredBy?.includes(userId)
                                  ? "0 2px 6px rgba(255, 215, 0, 0.5)" // subtle glow if starred
                                  : "none",
                        "&:hover": {
                                   color: "#FFD700",
                                   transform: "scale(1.3)", // grow on hover
                                   textShadow: "0 0 6px rgba(255, 215, 0, 0.6)",
                        },
                        zIndex: 2,
                       }}
                      >
                      ★
                      </Box>

                      <Typography sx={{ lineHeight: 1.4 }}>{renderMessageContent(msg, isMe)}</Typography>

                      {/* Timestamp + status */}
                      <MessageTimestamp isMe={isMe} msg={msg} statusIcon={statusIcon} />

                      {/* Reactions (compact badges) */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <MessageReactions isMe={isMe} msg={msg} toggleReaction={toggleReaction} />
                      )}

                      {/* Reaction button */}
                      <ReactionPicker handleReactionPicker={handleReactionPicker} msg={msg} />

                    </Box>

                    {/* Reaction picker mini (fixed position, anchored to button coords) */}
                    {activeReactionMsgId === msg.id && pickerCoords && (
                      <ReactionIcons pickerCoords={pickerCoords} reactionPickerRef={reactionPickerRef} toggleReaction={toggleReaction} msg={msg} />
                    )}
                  </Box>
                </Box>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </Box>
      )}

      {/* Input */}
      <ChatInput 
      blockedbyfriend={blockedbyfriend}
      input={input}
      setInput={setInput}
      handleSend={handleSend}
      showInputEmojiPicker={showInputEmojiPicker}
      setShowInputEmojiPicker={setShowInputEmojiPicker}
      socket={socket}
      handleFileUpload={handleFileUpload}
      />
    </Stack>
  );
}