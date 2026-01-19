/* eslint-disable @typescript-eslint/no-explicit-any */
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
  IconButton,
  Typography,
  Paper,
  Stack,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/utils/apiEndpoint";
import Loader from "../common/Loader";
import { motion, AnimatePresence } from "framer-motion";

type ApiRequestRaw =
  | { id: number; from?: any; sender?: any }
  | any;

interface FriendRequest {
  id: number;
  sender: { id?: number; fullName?: string; avatarUrl?: string } | null;
}

interface FriendRequestsProps {
  open: boolean;
  onClose: () => void;
}

export default function FriendRequests({ open, onClose }: FriendRequestsProps) {
  const [friendList, setFriendList] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) fetchRequests();
  }, [open]);

  const normalize = (raw: ApiRequestRaw): FriendRequest | null => {
    if (!raw || typeof raw !== "object") return null;
    const sender = raw.from ?? raw.sender ?? raw.user ?? null;

    return {
      id: Number(raw.id),
      sender:
        sender && typeof sender === "object"
          ? {
              id: sender.id,
              fullName: sender.fullName ?? sender.name ?? "Unknown",
              avatarUrl: sender.avatarUrl ?? sender.image ?? null,
            }
          : null,
    };
  };

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.FRIEND_REQUEST);
      if (!res.ok) throw new Error(await res.text().catch(() => `HTTP ${res.status}`));

      const data = await res.json();
      const rawArr: ApiRequestRaw[] = Array.isArray(data)
        ? data
        : Array.isArray((data as any).requests)
        ? (data as any).requests
        : [];

      const normalized = rawArr.map(normalize).filter((r): r is FriendRequest => r !== null);

      // Animate new requests: show latest at top
      setFriendList((prev) => {
        const existingIds = new Set(prev.map((f) => f.id));
        const newRequests = normalized.filter((f) => !existingIds.has(f.id));
        return [...newRequests, ...prev.filter((f) => normalized.some((n) => n.id === f.id))];
      });
    } catch (err: any) {
      console.error("Failed to fetch requests:", err);
      setError("Failed to load requests");
      setFriendList([]);
    } finally {
      setLoading(false);
    }
  };

  const respondRequest = async (id: number, action: "ACCEPTED" | "REJECTED") => {
    try {
      const res = await fetch(API_ENDPOINTS.FRIEND_RESPOND, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: id, action }),
      });
      if (!res.ok) throw new Error(await res.text().catch(() => `HTTP ${res.status}`));

      // Animate removal
      setFriendList((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Respond error:", err);
      setError("Failed to update request");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight="bold">
          Friend Requests
        </Typography>
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Stack alignItems="center" mt={3}>
            <Loader text="Fetching requests..." />
          </Stack>
        ) : error ? (
          <Typography color="error" textAlign="center" mt={2}>
            {error}
          </Typography>
        ) : friendList.length === 0 ? (
          <Typography textAlign="center" color="text.secondary" mt={2}>
            No pending requests 🎉
          </Typography>
        ) : (
          <List sx={{ p: 0 }}>
            <AnimatePresence>
              {friendList.map((req) => (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                >
                  <ListItem sx={{ p: 0, mb: 1 }}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: 1.5,
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderRadius: 3,
                        transition: "all 0.2s ease",
                        "&:hover": { boxShadow: 8, transform: "translateY(-2px)" },
                      }}
                    >
                      <Stack direction="row" spacing={2} alignItems="center">
                        <ListItemAvatar>
                          {req.sender?.avatarUrl ? (
                            <Avatar src={req.sender.avatarUrl} sx={{ width: 50, height: 50 }} />
                          ) : (
                            <Avatar sx={{ width: 50, height: 50 }}>
                              {(req.sender?.fullName?.[0] ?? "?").toUpperCase()}
                            </Avatar>
                          )}
                        </ListItemAvatar>

                        <ListItemText
                          primary={
                            <Typography fontWeight={600}>{req.sender?.fullName ?? "Unknown"}</Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              sent you a friend request
                            </Typography>
                          }
                        />
                      </Stack>

                      <Stack direction="row" spacing={0.5}>
                        <IconButton
                          color="success"
                          size="medium"
                          onClick={() => respondRequest(req.id, "ACCEPTED")}
                          sx={{
                            bgcolor: "success.light",
                            "&:hover": { bgcolor: "success.main" },
                            transition: "all 0.2s",
                          }}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="medium"
                          onClick={() => respondRequest(req.id, "REJECTED")}
                          sx={{
                            bgcolor: "error.light",
                            "&:hover": { bgcolor: "error.main" },
                            transition: "all 0.2s",
                          }}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Paper>
                  </ListItem>
                </motion.div>
              ))}
            </AnimatePresence>
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}