"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Badge,
  Paper,
  Stack,
  Typography,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface Chat {
  chatId: number;
  name: string;
  lastMessage: string;
  unread: number;
  avatar?: string | null;
}

interface AllChatsProps {
  open: boolean;
  onClose: () => void;
}

export default function AllChats({ open, onClose }: AllChatsProps) {
  const [chatList, setChatList] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      fetchChats();
    }
  }, [open]);

  const fetchChats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chats/all");
      const data = await res.json();
      setChatList(data.chats || []);
    } catch (err) {
      console.error("Failed to fetch chats", err);
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          All Chats
        </Typography>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Stack alignItems="center" mt={3}>
            <CircularProgress />
          </Stack>
        ) : chatList.length === 0 ? (
          <Typography textAlign="center" color="text.secondary" mt={2}>
            No chats available
          </Typography>
        ) : (
          <List>
            {chatList.map((chat) => (
              <ListItem key={chat.chatId} sx={{ mb: 1, p: 0 }}>
                <Paper
                  component={motion.div}
                  whileHover={{ scale: 1.02 }}
                  elevation={2}
                  sx={{
                    p: 1.5,
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "0.2s",
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <ListItemAvatar>
                      <Avatar src={chat.avatar || ""}>
                        {chat.name[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <Stack spacing={0.3}>
                      <Typography fontWeight="bold">{chat.name}</Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        maxWidth={180}
                      >
                        {chat.lastMessage || "No messages yet"}
                      </Typography>
                    </Stack>
                  </Stack>

                  {chat.unread > 0 && (
                    <Badge badgeContent={chat.unread} color="primary" />
                  )}
                </Paper>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}