"use client";

import React, { useEffect, useState } from "react";
import {
  Drawer,
  Box,
  Avatar,
  Typography,
  IconButton,
  Divider,
  Stack,
  Paper,
  Badge,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EmailIcon from "@mui/icons-material/Email";
import InfoIcon from "@mui/icons-material/Info";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { useSocket } from "@/utils/socket";
import { timeAgoIST } from "@/constant";
import Loader from "../common/Loader";

interface Friend {
  id: number;
  fullName: string;
  avatarUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  bio?: string | null;
  isOnline?: boolean;
  lastSeen?: string | null;
  createdAt?: string | null;
}

interface ViewProfileProps {
  friendId: number;
  open: boolean;
  onClose: () => void;
}

const ViewProfile: React.FC<ViewProfileProps> = ({ friendId, open, onClose }) => {
  const { socket } = useSocket();
  const [friend, setFriend] = useState<Friend | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!socket || !friendId || !open) return;

    setLoading(true);
    setFriend(null);

    // fetch profile
    socket.emit("getProfile", friendId, (profile: Friend | null) => {
      setFriend(profile);
      setLoading(false);
    });

    // listen for profile updates
    const handleProfileUpdate = (updated: Friend) => {
      if (updated.id === friendId) setFriend(updated);
    };
    socket.on("profileUpdated", handleProfileUpdate);

    return () => {
      socket.off("profileUpdated", handleProfileUpdate);
    };
  }, [socket, friendId, open]);

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box
        sx={{
          width: 400,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          bgcolor: "background.default",
        }}
      >
        {loading ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Loader text="Loading profile..." />
          </Box>
        ) : friend ? (
          <>
            {/* Header */}
            <Box
              sx={{
                position: "relative",
                p: 4,
                background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
                color: "white",
                textAlign: "center",
              }}
            >
              <IconButton
                onClick={onClose}
                sx={{ position: "absolute", top: 12, right: 12, color: "white" }}
              >
                <CloseIcon />
              </IconButton>

              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                badgeContent={
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      border: "2px solid white",
                      bgcolor: friend.isOnline ? "success.main" : "grey.500",
                    }}
                  />
                }
              >
                <Avatar
                  src={friend.avatarUrl || ""}
                  sx={{
                    width: 120,
                    height: 120,
                    margin: "0 auto",
                    boxShadow: "0 6px 18px rgba(0,0,0,0.4)",
                    border: "3px solid white",
                    fontSize: 38,
                    fontWeight: 700,
                  }}
                >
                  {friend.fullName?.[0]}
                </Avatar>
              </Badge>

              <Typography variant="h6" fontWeight={700} sx={{ mt: 2 }}>
                {friend.fullName}
              </Typography>

              {/* {friend.isOnline !== undefined && (
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {friend.isOnline
                    ? "Online"
                    : `Last seen: ${timeAgoIST(friend?.lastSeen) || "Unknown"}`}
                </Typography>
              )} */}
            </Box>

            {/* Info section */}
            <Box sx={{ flex: 1, p: 3 }}>
              <Stack spacing={2}>
                {friend.email && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      backdropFilter: "blur(8px)",
                      backgroundColor: "rgba(255,255,255,0.6)",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <EmailIcon fontSize="small" color="primary" />
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 600, color: "text.secondary" }}
                        >
                          Email
                        </Typography>
                        <Typography variant="body1">{friend.email}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                )}

                {friend.phone && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      backdropFilter: "blur(8px)",
                      backgroundColor: "rgba(255,255,255,0.6)",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <InfoIcon fontSize="small" color="primary" />
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 600, color: "text.secondary" }}
                        >
                          Phone
                        </Typography>
                        <Typography variant="body1">{friend.phone}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                )}

                {friend.bio && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      backdropFilter: "blur(8px)",
                      backgroundColor: "rgba(255,255,255,0.6)",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <InfoIcon fontSize="small" color="primary" />
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 600, color: "text.secondary" }}
                        >
                          Bio
                        </Typography>
                        <Typography variant="body1">{friend.bio}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                )}

                {friend.createdAt && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      backdropFilter: "blur(8px)",
                      backgroundColor: "rgba(255,255,255,0.6)",
                      boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CalendarMonthIcon fontSize="small" color="primary" />
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 600, color: "text.secondary" }}
                        >
                          Member Since
                        </Typography>
                        <Typography variant="body1">
                          {new Date(friend.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                )}
              </Stack>
            </Box>

            {/* Footer */}
            <Divider />
            <Box
              sx={{
                textAlign: "center",
                py: 2,
                fontSize: 12,
                color: "text.secondary",
                bgcolor: "background.paper",
              }}
            >
              © 2025 YourApp • Profile View
            </Box>
          </>
        ) : (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              p: 4,
            }}
          >
            <Typography color="text.secondary">Profile not found.</Typography>
          </Box>
        )}
      </Box>
    </Drawer>
  );
};

export default ViewProfile;