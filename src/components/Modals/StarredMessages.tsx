/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Avatar,
  Box,
  Divider,
} from "@mui/material";
import { useSession } from "next-auth/react";
import io from "socket.io-client";
import dayjs from "dayjs";
import Loader from "../common/Loader";
import { decryptMessage } from "../authentication/encrpytMessage";

let socket: any;

interface StarredMessage {
  id: number;
  content: string;
  sender: {
    id: number;
    fullName: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

interface StarredMessagesModalProps {
  open: boolean;
  onClose: () => void;
}

export default function StarredMessagesModal({ open, onClose }: StarredMessagesModalProps) {
  const { data: session } = useSession();
  const userId = Number(session?.user?.id);

  const [starredMessages, setStarredMessages] = useState<StarredMessage[]>([]);
  const [loading, setLoading] = useState(false);

  // Initialize socket
  useEffect(() => {
    if (!socket) {
      socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, { transports: ["websocket"] });
    }
  }, []);

  // Fetch starred messages when modal opens
  useEffect(() => {
    if (!open || !socket || !userId) return;

    setLoading(true);
    socket.emit("getStarredMessages", { userId });

    socket.once("starredMessages", (messages: StarredMessage[]) => {
      setStarredMessages(messages);
      setLoading(false);
    });

    return () => {
      socket.off("starredMessages");
    };
  }, [open, userId]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Starred Messages</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <Loader text="Loading Starred Messages" />
          </Box>
        ) : starredMessages.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            You haven’t starred any messages yet.
          </Typography>
        ) : (
          starredMessages.map((msg) => (
            <Box key={msg.id} sx={{ display: "flex", gap: 2, mb: 2 }}>
              <Avatar src={msg.sender.avatarUrl || undefined} sx={{ width: 36, height: 36 }}>
                {msg.sender.fullName[0]}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2">{msg.sender.fullName}</Typography>
                <Typography
                  variant="body2"
                  sx={{
                    bgcolor: "grey.100",
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    wordBreak: "break-word",
                  }}
                >
                  {decryptMessage(msg.content)}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                  {dayjs(msg.createdAt).format("MMM D, YYYY h:mm A")}
                </Typography>
              </Box>
            </Box>
          ))
        )}
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}