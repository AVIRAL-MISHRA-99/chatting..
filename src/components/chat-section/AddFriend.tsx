"use client";

import { API_ENDPOINTS } from "@/utils/apiEndpoint";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Avatar,
  Box,
  Divider,
  Alert,
} from "@mui/material";
import { useState } from "react";

interface AddFriendProps {
  open: boolean;
  onClose: () => void;
}

export default function AddFriend({ open, onClose }: AddFriendProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"search" | "confirm">("search");
  const [user, setUser] = useState<{ name: string; avatarUrl?: string } | null>(
    null
  );
  const [message, setMessage] = useState("");

  // Step 1: Search user
  const handleSearchUser = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(API_ENDPOINTS.FIND_FRIEND, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ User not found.");
        setUser(null);
      } else {
        setUser({ name: data.fullName, avatarUrl: data.avatarUrl });
        setStep("confirm");
      }
    } catch {
      setMessage("⚠️ Server error, please try again later.");
    }
    setLoading(false);
  };

  // Step 2: Confirm & send request
  const handleAddFriend = async () => {
    if (!user) return;
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(API_ENDPOINTS.ADD_FRIEND, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "❌ Failed to send request.");
      } else {
        setMessage("✅ Friend request sent successfully!");
        setPhone("");
        setStep("search");
        setUser(null);
      }
    } catch {
      setMessage("⚠️ Server error, please try again later.");
    }
    setLoading(false);
  };

  // Reset when dialog closes
  const handleClose = () => {
    setPhone("");
    setStep("search");
    setUser(null);
    setMessage("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: { borderRadius: 3, p: 1.5 },
      }}
    >
      <DialogTitle sx={{ fontWeight: "bold", textAlign: "center" }}>
        {step === "search" ? "Add a Friend" : "Confirm Friend"}
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ mt: 2 }}>
        {/* Step 1: Search */}
        {step === "search" && (
          <>
            <Typography variant="body2" sx={{ mb: 1.5, color: "text.secondary" }}>
              Enter your friend’s phone number to find them.
            </Typography>
            <TextField
              fullWidth
              label="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
              size="small"
            />
          </>
        )}

        {/* Step 2: Confirm */}
        {step === "confirm" && user && (
          <Box
            display="flex"
            alignItems="center"
            gap={2}
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "grey.50",
              border: "1px solid",
              borderColor: "grey.200",
              mt: 1,
            }}
          >
            <Avatar
              src={user.avatarUrl || ""}
              alt={user.name}
              sx={{ width: 50, height: 50 }}
            />
            <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
              {user.name}
            </Typography>
          </Box>
        )}

        {/* Message / Alerts */}
        {message && (
          <Alert
            severity={
              message.includes("✅") ? "success" : message.includes("❌") ? "error" : "warning"
            }
            sx={{ mt: 2, borderRadius: 2 }}
          >
            {message}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: "space-between", p: 2 }}>
        <Button onClick={handleClose} disabled={loading} color="inherit">
          Cancel
        </Button>
        {step === "search" ? (
          <Button
            onClick={handleSearchUser}
            disabled={!phone || loading}
            variant="contained"
            sx={{ px: 3, fontWeight: "bold" }}
          >
            {loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Next"
            )}
          </Button>
        ) : (
          <Button
            onClick={handleAddFriend}
            disabled={loading}
            variant="contained"
            sx={{ px: 3, fontWeight: "bold" }}
          >
            {loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Confirm"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}