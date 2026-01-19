/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Button,
  Typography,
  Box,
  Divider,
  TextField,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useSocket } from "@/utils/socket";

interface BlockedUsersModalProps {
  open: boolean;
  onClose: () => void;
  userId: number;
}

const BlockedUsersModal: React.FC<BlockedUsersModalProps> = ({ open, onClose, userId }) => {
  const { socket } = useSocket();
  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  // Fetch blocked users whenever modal opens
  useEffect(() => {
    if (!socket || !open) return;

    socket.emit("getBlockedUsers", userId, (blocked: any[]) => {
      setBlockedUsers(blocked);
    });

    // Listen to unblock events in real-time
    const handleUserUnblocked = ({ blockedId }: any) => {
      setBlockedUsers((prev) => prev.filter((u) => u.id !== blockedId));
    };

    socket.on("userUnblocked", handleUserUnblocked);

    return () => {
      socket.off("userUnblocked", handleUserUnblocked);
    };
  }, [socket, open, userId]);

  const handleUnblock = (blockedId: number) => {
    socket?.emit("unblockUser", { blockerId: userId, blockedId });
  };

  // Filtered list
  const filteredUsers = blockedUsers.filter((user) =>
    user.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: "0px 8px 24px rgba(0,0,0,0.2)",
          p: 1,
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 600,
          textAlign: "center",
          fontSize: "1.25rem",
          pb: 1,
        }}
      >
        Blocked Users
      </DialogTitle>
      <Divider />

      {/* Search bar */}
      <Box px={2} py={1.5}>
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
          placeholder="Search blocked users..."
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            bgcolor: "background.paper",
            borderRadius: 2,
          }}
        />
      </Box>

      <DialogContent sx={{ mt: 1 }}>
        {filteredUsers.length === 0 ? (
          <Box textAlign="center" py={4}>
            <Typography variant="body1" color="text.secondary">
              {blockedUsers.length === 0
                ? "You haven’t blocked anyone yet."
                : "No blocked users found."}
            </Typography>
          </Box>
        ) : (
          <List sx={{ width: "100%" }}>
            {filteredUsers.map((user) => (
              <ListItem
                key={user.id}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: "background.paper",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
                secondaryAction={
                  <Button
                    variant="outlined"
                    size="small"
                    color="primary"
                    onClick={() => handleUnblock(user.id)}
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                      fontWeight: 500,
                      px: 2,
                    }}
                  >
                    Unblock
                  </Button>
                }
              >
                <ListItemAvatar>
                  <Avatar
                    src={user.avatarUrl || undefined}
                    sx={{
                      bgcolor: "primary.main",
                      color: "white",
                      fontWeight: 600,
                    }}
                  >
                    {!user.avatarUrl && user.fullName?.[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography fontWeight={500} fontSize="1rem">
                      {user.fullName}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary">
                      {user.isOnline
                        ? "Online"
                        : `Last seen: ${new Date(user.lastSeen).toLocaleString()}`}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BlockedUsersModal;