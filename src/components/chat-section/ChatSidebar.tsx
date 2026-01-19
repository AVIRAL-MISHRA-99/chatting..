/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Box,
  Stack,
  Typography,
  Paper,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Drawer,
  useMediaQuery,
  Backdrop,
  styled,
  Skeleton,
} from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "@/utils/socket";
import { formatLastSeenDynamic } from "@/constant";
import ChatSidebarHeader from "../sidebar-component/ChatSidebarHeader";
import { Friend } from "@/interfaces/Friend";
import { ChatSidebarProps } from "@/interfaces/ChatSidebarProps";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import { Close } from "@mui/icons-material";
import { API_ENDPOINTS } from "@/utils/apiEndpoint";

const OnlineDot = styled("span")(({ theme }) => ({
  position: "absolute",
  bottom: 2,
  right: 2,
  width: 14,
  height: 14,
  borderRadius: "50%",
  border: `2px solid ${theme.palette.background.paper}`,
  backgroundColor: "#44b700",
}));

const sortFriends = (friends: Friend[]) =>
  [...friends].sort(
    (a, b) =>
      (b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0) -
      (a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0)
  );

export default function ChatSidebar({ onSelectFriend }: ChatSidebarProps) {
  const { data: session } = useSession();
  const { socket } = useSocket();

  const [friends, setFriends] = useState<Friend[]>([]);
  const [unreadMap, setUnreadMap] = useState<Record<number, number>>({});
  const [userData, setUserData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const isMobile = useMediaQuery("(max-width:600px)");
  const userId = Number(session?.user?.id);

  // ===== API Fetch for Initial Data =====
  useEffect(() => {
    if (!userId) return;
    let isMounted = true;

    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [profileRes, friendsRes] = await Promise.all([
          fetch(API_ENDPOINTS.GET_USER_DATA(userId)),
          fetch(API_ENDPOINTS.GET_FRIEND_LIST(userId)),
        ]);

        const profile = await profileRes.json();
        const friendsList = await friendsRes.json();

        if (isMounted) {
          setUserData(profile);
          setFriends(sortFriends(friendsList));
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch initial chat data:", error);
        setLoading(false);
      }
    };

    fetchInitialData();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  // ===== Socket Setup and Sync =====
  useEffect(() => {
    if (!socket || !userId) return;

    socket.emit("userOnline", userId);

    // Fallback to socket-based fetch (slower, but keeps sync)
    socket.emit("getProfile", userId, (user: any) => user && setUserData(user));
    socket.emit("getFriends", userId, (list: Friend[]) => {
      setFriends((prev) => {
        const merged = mergeFriends(prev, list);
        return sortFriends(merged);
      });
      setLoading(false);
    });

    socket.on("aboutMeUpdated", handleProfileUpdate);
    socket.on("profileUpdated", handleProfileUpdate);
    socket.on("friendsUpdated", handleFriendsUpdate);
    socket.on("unreadCount", handleUnreadCount);
    socket.on("statusUpdate", handleStatusUpdate);
    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("aboutMeUpdated", handleProfileUpdate);
      socket.off("profileUpdated", handleProfileUpdate);
      socket.off("friendsUpdated", handleFriendsUpdate);
      socket.off("unreadCount", handleUnreadCount);
      socket.off("statusUpdate", handleStatusUpdate);
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, userId]);

  // ===== Helper: Merge API and Socket Friend Lists =====
  const mergeFriends = useCallback((apiFriends: Friend[], socketFriends: Friend[]) => {
    const map = new Map<number, Friend>();
    [...apiFriends, ...socketFriends].forEach((f) => map.set(f.id, f));
    return Array.from(map.values());
  }, []);

  // ===== Socket Handlers =====
  const handleProfileUpdate = useCallback(
    (updated: any) => {
      if (updated.id === userId) setUserData(updated);
    },
    [userId]
  );

  const handleFriendsUpdate = useCallback((updatedFriends: Friend[]) => {
    setFriends((prev) => sortFriends(mergeFriends(prev, updatedFriends)));
    setLoading(false);
  }, [mergeFriends]);

  const handleUnreadCount = useCallback(
    ({ friendId, count }: { chatId: number; friendId: number; count: number }) =>
      setUnreadMap((prev) => ({ ...prev, [friendId]: count })),
    []
  );

  const handleStatusUpdate = useCallback(
    ({ userId: uid, isOnline }: { userId: number; isOnline: boolean }) => {
      setFriends((prev) =>
        prev.map((f) => (f.id === uid ? { ...f, isOnline } : f))
      );
    },
    []
  );

  const handleNewMessage = useCallback(
    (msg: { chatId: number; senderId: number; createdAt: string }) => {
      setFriends((prev) =>
        sortFriends(
          prev.map((f) =>
            f.chatId === msg.chatId ? { ...f, lastMessageAt: msg.createdAt } : f
          )
        )
      );

      if (msg.senderId !== userId) {
        setUnreadMap((prev) => ({
          ...prev,
          [msg.senderId]: (prev[msg.senderId] || 0) + 1,
        }));
      }
    },
    [userId]
  );

  // ===== Friend Selection =====
  const handleSelectFriend = useCallback(
    (friend: Friend) => {
      onSelectFriend(friend);
      if (!socket || !friend.chatId) return;

      socket.emit("markRead", { chatId: friend.chatId, readerId: userId });
      setUnreadMap((prev) => ({ ...prev, [friend.id]: 0 }));
      if (isMobile) setMobileOpen(false);
    },
    [socket, userId, onSelectFriend, isMobile]
  );

  // ===== Filtered Friends =====
  const filteredFriends = useMemo(
    () =>
      friends.filter((f) =>
        f.fullName.toLowerCase().includes(search.toLowerCase())
      ),
    [friends, search]
  );

  // ===== Loader Skeleton =====
  const renderLoader = () => (
    <Stack spacing={2} px={2} py={1}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Paper
          key={i}
          sx={{
            p: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 2,
            borderRadius: 3,
          }}
        >
          <Skeleton variant="circular" width={50} height={50} />
          <Box>
            <Skeleton variant="text" width={120} height={20} />
            <Skeleton variant="text" width={80} height={16} />
          </Box>
        </Paper>
      ))}
    </Stack>
  );

  // ===== Sidebar Content =====
  const sidebarContent = useMemo(
    () => (
      <Box
        sx={{
          width: { xs: "100%", sm: 320 },
          height: "100vh",
          bgcolor: "#f9fafb",
          display: "flex",
          flexDirection: "column",
          boxShadow: { sm: "0 2px 12px rgba(0,0,0,0.08)" },
        }}
      >
        {isMobile && (
          <IconButton
            onClick={() => setMobileOpen(false)}
            sx={{ alignSelf: "flex-end", m: 0.5 }}
          >
            <Close />
          </IconButton>
        )}

        <ChatSidebarHeader userData={userData} />

        {/* Search bar */}
        <Box px={2} py={1}>
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            placeholder="Search friends..."
            size="small"
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "999px",
                backgroundColor: "#fff",
                fontSize: { xs: "0.85rem", sm: "0.9rem" },
              },
            }}
          />
        </Box>

        {/* Friends list */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: { xs: 1, sm: 2 },
            py: 1,
            "&::-webkit-scrollbar": { width: 4 },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#c0c0c0",
              borderRadius: 3,
            },
          }}
        >
          {loading ? (
            renderLoader()
          ) : filteredFriends.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center", mt: 4 }}
            >
              {friends.length === 0 ? "No friends yet." : "No matches found."}
            </Typography>
          ) : (
            <AnimatePresence>
  {filteredFriends.map((friend) => (
    <motion.div
      key={friend.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
    >
      <Paper
        onClick={() => handleSelectFriend(friend)}
        sx={{
          p: { xs: 1, sm: 1.5 },
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 1.2,
          cursor: "pointer",
          borderRadius: 3,
          backgroundColor: "#fff",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          "&:hover": {
            bgcolor: "#f0f4ff",
            boxShadow: { sm: "0 4px 12px rgba(0,0,0,0.08)" },
          },
        }}
        component={motion.div}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        layout
      >
        <Box sx={{ position: "relative", display: "inline-block" }}>
          <Avatar
            sx={{
              width: { xs: 42, sm: 50 },
              height: { xs: 42, sm: 50 },
              fontWeight: 600,
              fontSize: { xs: 16, sm: 18 },
            }}
            src={friend.avatarUrl || undefined}
          >
            {!friend.avatarUrl && friend.fullName[0]}
          </Avatar>
          {friend.isOnline && <OnlineDot />}
          {unreadMap[friend.id] > 0 && (
            <Box
              sx={{
                position: "absolute",
                top: -4,
                left: -4,
                backgroundColor: "#f44336",
                color: "#fff",
                borderRadius: "50%",
                width: 18,
                height: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.65rem",
                fontWeight: 600,
                border: "2px solid white",
              }}
            >
              {unreadMap[friend.id]}
            </Box>
          )}
        </Box>

        <Stack spacing={0.2}>
          <Typography fontWeight={600} fontSize={{ xs: 14, sm: 15 }}>
            {friend.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {friend.isOnline
              ? "Online"
              : formatLastSeenDynamic(friend?.lastSeen)}
          </Typography>
        </Stack>
      </Paper>
    </motion.div>
  ))}
</AnimatePresence>
          )}
        </Box>
      </Box>
    ),
    [friends, filteredFriends, unreadMap, userData, search, isMobile, loading]
  );

  // ===== Render =====
  return (
    <>
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{
            position: "fixed",
            top: 6,
            left: 6,
            zIndex: 1500,
            bgcolor: "#fff",
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {!isMobile && sidebarContent}

      <Drawer
        anchor="bottom"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: "100%", maxWidth: 400 } }}
      >
        {sidebarContent}
      </Drawer>

      <Backdrop
        open={mobileOpen}
        onClick={() => setMobileOpen(false)}
        sx={{ zIndex: 1200, bgcolor: "rgba(0,0,0,0.3)" }}
      />
    </>
  );
}