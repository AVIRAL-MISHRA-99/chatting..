/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import {
  Paper,
  Avatar,
  Typography,
  IconButton,
  Box,
  Stack,
  Menu,
  MenuItem,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  Divider,
  ListItemIcon,
  CircularProgress,
} from "@mui/material";
import VideoCameraFrontIcon from "@mui/icons-material/VideoCameraFront";
import {
  MoreVert as MoreVertIcon,
  Circle as CircleIcon,
  Block as BlockIcon,
  Person as PersonIcon,
  Report as ReportIcon,
  DeleteForever as DeleteForeverIcon,
  Download,
} from "@mui/icons-material";
import io from "socket.io-client";
import { useSession } from "next-auth/react";
import ViewProfile from "../Profile/ViewProfile";
import dayjs from "dayjs";
import isToday from "dayjs/plugin/isToday";
import { formatLastSeenDynamic } from "@/constant";
import toast from "react-hot-toast";
import VoiceCallModal from "../Modals/VoiceCallModal";
import VideoCallModal from "../Modals/VideoCallModal";
import jsPDF from "jspdf";
import { decryptMessage } from "../authentication/encrpytMessage";

dayjs.extend(isToday);

let socket: any;

interface ChatHeaderProps {
  friend: {
    id: number;
    fullName: string;
    avatarUrl?: string;
    isOnline?: boolean;
    lastSeen?: string;
    email?: string;
    description?: string;
  };
}

export default function ChatHeader({ friend }: ChatHeaderProps) {
  const { data: session } = useSession();
  const userId = Number(session?.user?.id);

  const [isOnline, setIsOnline] = useState<any>(false);
  const [lastSeen, setLastSeen] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [confirmBlockOpen, setConfirmBlockOpen] = useState(false);
  const [confirmDeleteAllOpen, setConfirmDeleteAllOpen] = useState(false);
  const [youBlocked, setYouBlocked] = useState(false);
  const [blockedByFriend, setBlockedByFriend] = useState(false);
  const [videoOpenCall, setOpenVideoCall] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  const menuOpen = Boolean(anchorEl);

  const handleExportChat = () => {
  if (!socket) return;
  toast.loading("Preparing chat export...");
  
  socket.emit("requestChatExport", { userId, friendId: friend.id });
};

  useEffect(() => {
  if (!socket) return;

  const handleChatExport = ({
    success,
    messages,
    error,
  }: {
    success: boolean;
    messages?: any[];
    error?: string;
  }) => {
    toast.dismiss();

    if (!success || !messages) {
      toast.error(error || "Failed to export chat.");
      return;
    }

    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const pageHeight = doc.internal.pageSize.height - 20;
    const pageWidth = doc.internal.pageSize.width;
    let y = 20;

    // 🎨 Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(33, 37, 41);
    doc.text(`Chat Export with ${friend.fullName}`, pageWidth / 2, y, { align: "center" });

    y += 10;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`Exported on: ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: "center" });

    y += 10;
    doc.setDrawColor(200);
    doc.line(10, y, pageWidth - 10, y);
    y += 10;

    // 🧾 Chat messages
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    messages.forEach((msg: any) => {
      const sender = msg.senderId === userId ? "You" : friend.fullName;
      const time = new Date(msg.createdAt).toLocaleString();
      const text = decryptMessage(msg.content || "");

      // 🎈 Message bubble style
      const isUser = msg.senderId === userId;
      const bubbleColor: [number, number, number] = isUser
        ? [230, 247, 255]
        : [240, 240, 240];
      const textColor: [number, number, number] = [30, 30, 30];
      const maxWidth = 150;

      const formatted = `[${time}] ${sender}: ${text}`;
      const splitText = doc.splitTextToSize(formatted, maxWidth);
      const bubbleHeight = splitText.length * 6 + 4;
      const bubbleWidth = Math.min(
        doc.getTextWidth(splitText.join(" ")) + 10,
        maxWidth + 10
      );

      if (y + bubbleHeight > pageHeight) {
        doc.addPage();
        y = 20;
      }

      const x = isUser ? pageWidth - bubbleWidth - 10 : 10;

      // Bubble background
      doc.setFillColor(...bubbleColor);
      doc.roundedRect(x, y, bubbleWidth, bubbleHeight, 4, 4, "F");

      // Message text
      doc.setTextColor(...textColor);
      doc.text(splitText, x + 5, y + 6);

      y += bubbleHeight + 5;
    });

    // 🧾 Footer
    if (y + 20 > pageHeight) doc.addPage();
    y = pageHeight - 10;
    doc.setDrawColor(180);
    doc.line(10, y - 5, pageWidth - 10, y - 5);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text("ChatFlow Secure Export © 2025", pageWidth / 2, y, { align: "center" });

    // 📦 Save PDF
    const fileName = `chat_${friend.fullName.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
    doc.save(fileName);

    toast.success("Chat exported successfully!");
  };

  socket.on("receiveChatExport", handleChatExport);
  return () => socket.off("receiveChatExport", handleChatExport);
}, [socket, friend, userId]);

  useEffect(() => {
    setIsOnline(friend?.isOnline)
    setLastSeen(friend?.lastSeen);
  }, [friend])

  // Menu handlers
  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  // Initialize socket
  useEffect(() => {
    if (!socket) {
      socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, { transports: ["websocket"] });
    }
  }, []);

  // Emit user online
  useEffect(() => {
    if (!userId || !socket) return;
    socket.once("connect", () => socket.emit("userOnline", userId));
    const handleBeforeUnload = () => socket.disconnect();
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [userId]);

  // Listen for friend's online status
  useEffect(() => {
    if (!friend || !socket) return;
    const handleStatusUpdate = ({ userId: updatedId, isOnline }: any) => {
      if (updatedId === friend.id) {
        setIsOnline(isOnline);
        if (!isOnline) setLastSeen(new Date().toISOString());
      }
    };
    socket.on("statusUpdate", handleStatusUpdate);
    return () => socket.off("statusUpdate", handleStatusUpdate);
  }, [friend]);

  // Block/unblock state listeners
  useEffect(() => {
    if (!socket || !friend) return;

    const handleBlockedStatus = ({ youBlocked, blockedByFriend }: any) => {
      setYouBlocked(youBlocked);
      setBlockedByFriend(blockedByFriend);
    };
    const handleUserBlocked = ({ blockedId }: any) => {
      if (blockedId === friend.id) setYouBlocked(true);
    };
    const handleUserUnblocked = ({ blockedId }: any) => {
      if (blockedId === friend.id) setYouBlocked(false);
    };
    const handleYouWereBlocked = ({ by }: any) => {
      if (by === friend.id) setBlockedByFriend(true);
    };
    const handleYouWereUnblocked = ({ by }: any) => {
      if (by === friend.id) setBlockedByFriend(false);
    };

    socket.on("blockedStatus", handleBlockedStatus);
    socket.on("userBlocked", handleUserBlocked);
    socket.on("userUnblocked", handleUserUnblocked);
    socket.on("youWereBlocked", handleYouWereBlocked);
    socket.on("youWereUnblocked", handleYouWereUnblocked);

    socket.emit("checkBlocked", { userId, friendId: friend.id });

    return () => {
      socket.off("blockedStatus", handleBlockedStatus);
      socket.off("userBlocked", handleUserBlocked);
      socket.off("userUnblocked", handleUserUnblocked);
      socket.off("youWereBlocked", handleYouWereBlocked);
      socket.off("youWereUnblocked", handleYouWereUnblocked);
    };
  }, [friend, userId]);

  // Block/unblock toggle
  const handleBlockToggle = () => {
    if (!userId || !friend) return;
    socket.emit(youBlocked ? "unblockUser" : "blockUser", { blockerId: userId, blockedId: friend.id });
    setConfirmBlockOpen(false);
    handleMenuClose();
  };

  // Delete all chats for me
  const handleDeleteAllChats = () => {
    if (!socket) return;
    setLoadingDelete(true);
    socket.emit("deleteAllChats", { userId, friendId: friend.id }, (response: any) => {
      setLoadingDelete(false);
      setConfirmDeleteAllOpen(false);
      if (!response.success) toast.error(response.message || "Failed to delete chats.");
    });
  };

  // Open report dialog
  const handleOpenReportDialog = () => {
    setReportReason("");
    setReportDialogOpen(true);
    handleMenuClose();
  };

  // Submit report
  const handleSubmitReport = () => {
    if (!socket || !reportReason.trim()) return;
    setReportLoading(true);
    socket.emit("reportUser", {
      reporterId: userId,
      reportedId: friend.id,
      reason: reportReason.trim(),
    });
  };

  // Listen for report confirmation
  useEffect(() => {
    if (!socket) return;

    const handleReportCreated = ({ success, report, error }: any) => {
      setReportLoading(false);
      setReportDialogOpen(false);
      if (success) {
        toast.success("User reported successfully!");
      } else {
        toast.error(error || "Failed to report user.");
      }
    };

    socket.on("reportCreated", handleReportCreated);
    return () => socket.off("reportCreated", handleReportCreated);
  }, [socket]);

  return (
    <>
      {/* Chat Header */}
      <Paper
        elevation={1}
        sx={{
          p: 2,
          borderRadius: 0,
          borderBottom: "1px solid #e0e0e0",
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexShrink: 0,
          bgcolor: "background.paper",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        {/* Avatar */}
        <Box
          sx={{ position: "relative", cursor: friend.avatarUrl ? "pointer" : "default" }}
          onClick={() => friend.avatarUrl && setAvatarOpen(true)}
        >
          <Avatar
            src={friend.avatarUrl || ""}
            sx={{
              width: 56,
              height: 56,
              fontSize: 20,
              bgcolor: "primary.main",
              boxShadow: 2,
              transition: "transform 0.2s",
              "&:hover": friend.avatarUrl ? { transform: "scale(1.07)" } : {},
            }}
          >
            {friend.fullName?.[0]}
          </Avatar>
          {!blockedByFriend && (
            <CircleIcon
              sx={{
                position: "absolute",
                bottom: 2,
                right: 2,
                width: 14,
                height: 14,
                color: isOnline ? "success.main" : "grey.400",
                border: "2px solid white",
                borderRadius: "50%",
              }}
            />
          )}
        </Box>

        {/* Name & Status */}
        <Stack spacing={0.3} sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {friend.fullName}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {blockedByFriend
              ? "You were blocked"
              : isOnline
              ? "Online"
              : formatLastSeenDynamic(lastSeen)}
          </Typography>
        </Stack>

        <VoiceCallModal
        userId={userId}
        friendId={friend.id}
        friendName={friend.fullName}
        friendAvatar={friend.avatarUrl}
        />

        <IconButton
  size="small"
  color="primary"
  onClick={() => {
    socket.emit("initiateVideoCall", {
      callerId: userId,
      receiverId: friend.id,
      callerName: session?.user?.name,
      callerAvatar: session?.user?.image,
    });
    setOpenVideoCall(true);
  }}
>
  <VideoCameraFrontIcon />
</IconButton>

{videoOpenCall && 
  <VideoCallModal
    userId={userId}
    friendId={friend.id}
    friendName={friend.fullName}
    friendAvatar={friend.avatarUrl}
    videoOpen={videoOpenCall}
    onClose={() => setOpenVideoCall(false)}
  />
}

        {/* Menu Button */}
        <IconButton size="small" onClick={handleMenuOpen} sx={{ "&:hover": { bgcolor: "action.hover" } }}>
          <MoreVertIcon />
        </IconButton>
      </Paper>

      {/* Menu Items */}
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={() => { setDrawerOpen(true); handleMenuClose(); }}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          View Profile
        </MenuItem>

        <MenuItem onClick={handleOpenReportDialog}>
          <ListItemIcon><ReportIcon fontSize="small" /></ListItemIcon>
          Report User
        </MenuItem>

        <MenuItem onClick={handleExportChat}>
        <ListItemIcon><Download fontSize="small" /></ListItemIcon>
         Export Chat
        </MenuItem>

        <MenuItem onClick={() => setConfirmDeleteAllOpen(true)}>
          <ListItemIcon>
            <DeleteForeverIcon fontSize="small" color="error" />
          </ListItemIcon>
          Delete All Chats (For Me)
        </MenuItem>

        <Divider />

        <MenuItem onClick={() => setConfirmBlockOpen(true)}>
          <ListItemIcon>
            <BlockIcon fontSize="small" color={youBlocked ? "success" : "error"} />
          </ListItemIcon>
          {youBlocked ? "Unblock User" : "Block User"}
        </MenuItem>
      </Menu>

      {/* Confirm Block/Unblock */}
      <Dialog open={confirmBlockOpen} onClose={() => setConfirmBlockOpen(false)}>
        <DialogTitle>{youBlocked ? "Unblock this user?" : "Block this user?"}</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirmBlockOpen(false)}>Cancel</Button>
          <Button color={youBlocked ? "success" : "error"} variant="contained" onClick={handleBlockToggle}>
            {youBlocked ? "Unblock" : "Block"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Delete All Chats */}
      <Dialog open={confirmDeleteAllOpen} onClose={() => setConfirmDeleteAllOpen(false)}>
        <DialogTitle>Delete All Chats</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete all chats for yourself? Other users will still see their messages.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteAllOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteAllChats}
            startIcon={loadingDelete ? <CircularProgress size={20} /> : null}
          >
            Delete All
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report User Dialog */}
      <Dialog open={reportDialogOpen} onClose={() => setReportDialogOpen(false)}>
        <DialogTitle>Report User</DialogTitle>
        <DialogContent>
          <Typography mb={1}>Please describe why you are reporting this user:</Typography>
          <textarea
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            style={{
              width: "100%",
              minHeight: 100,
              padding: 8,
              borderRadius: 6,
              border: "1px solid #ccc",
              fontSize: 14,
              resize: "vertical",
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleSubmitReport}
            disabled={reportLoading || !reportReason.trim()}
          >
            {reportLoading ? "Reporting..." : "Report"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Profile Drawer */}
      <ViewProfile friendId={friend.id} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Avatar Full Image Modal */}
      {friend.avatarUrl && (
        <Dialog open={avatarOpen} onClose={() => setAvatarOpen(false)} maxWidth="sm" PaperProps={{ sx: { bgcolor: "black" } }}>
          <DialogContent sx={{ p: 0, display: "flex", justifyContent: "center" }}>
            <img
              src={friend.avatarUrl}
              alt={friend.fullName}
              style={{ width: "100%", height: "auto", maxHeight: "80vh", objectFit: "contain", borderRadius: 6 }}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}