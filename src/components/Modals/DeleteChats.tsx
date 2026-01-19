/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Stack,
  CircularProgress,
} from "@mui/material";
import toast from "react-hot-toast";

interface DeleteAllChatsModalProps {
  open: boolean;
  onClose: () => void;
  socket: any;
  userId: number;
  onDeleted?: () => void;
}

const DeleteAllChats: React.FC<DeleteAllChatsModalProps> = ({
  open,
  onClose,
  socket,
  userId,
  onDeleted,
}) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = () => {
    if (!socket) return;
    setLoading(true);

    socket.emit("deleteAllChats", userId, (response: any) => {
      setLoading(false);
      if (response.success) {
        onClose();
        if (onDeleted) onDeleted();
      } else {
        toast.error(response.message || "Failed to delete chats.");
      }
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Delete All Chats</DialogTitle>
      <DialogContent>
        <Typography variant="body1">
          Are you sure you want to delete all chats for yourself? This will
          only remove messages from your account. Other users will still see
          their messages.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1} sx={{ width: "100%", px: 2, pb: 1 }}>
          <Button
            variant="outlined"
            color="secondary"
            fullWidth
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            fullWidth
            onClick={handleDelete}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            Delete All
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteAllChats;