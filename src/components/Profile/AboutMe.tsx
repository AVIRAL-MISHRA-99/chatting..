/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Avatar,
  Box,
  Stack,
  Typography,
  TextField,
  IconButton,
  Chip,
  Slider,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useState, useCallback } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import Cropper from "react-easy-crop";
import getCroppedImg from "@/constant";

dayjs.extend(relativeTime);

interface AboutMeModalProps {
  open: boolean;
  onClose: () => void;
  userData: any;
  onUpdate: (updated: any) => void;
}

export default function AboutMeModal({
  open,
  onClose,
  userData,
  onUpdate,
}: AboutMeModalProps) {
  // Editable fields
  const [fullName, setFullName] = useState(userData.fullName);
  const [bio, setBio] = useState(userData.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(userData.avatarUrl || "");

  // Cropper states
  const [cropModal, setCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setSelectedImage(reader.result as string);
      setCropModal(true);
    };
  };

  const handleCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleUploadCropped = async () => {
    if (!selectedImage || !croppedAreaPixels) return;
    setLoading(true);
    try {
      const croppedBlob = await getCroppedImg(
        selectedImage,
        croppedAreaPixels
      );
      const formData = new FormData();
      formData.append("file", croppedBlob);
      formData.append("upload_preset", "chatx_unsigned");

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      setAvatarUrl(data.secure_url);
      setCropModal(false);
    } catch (err) {
      console.error("❌ Crop upload failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const updated = { ...userData, fullName, bio, avatarUrl };
    onUpdate(updated);
    onClose();
  };

  return (
    <>
      {/* Main About Me Modal */}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>Profile Settings</DialogTitle>
        <DialogContent>
          <Stack spacing={3} alignItems="center">
            {/* Avatar with upload */}
            <Box sx={{ position: "relative", width: 110, height: 110 }}>
              <Avatar
                src={avatarUrl || undefined}
                sx={{
                  width: 110,
                  height: 110,
                  bgcolor: "primary.main",
                  fontSize: 36,
                }}
              >
                {!avatarUrl && userData.fullName[0]}
              </Avatar>
              <IconButton
                component="label"
                sx={{
                  position: "absolute",
                  bottom: 4,
                  right: 4,
                  bgcolor: "background.paper",
                  boxShadow: 2,
                }}
              >
                <CloudUploadIcon fontSize="small" />
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </IconButton>
            </Box>

            {/* Online/Last Seen */}
            <Chip
              label={
                userData.isOnline
                  ? "Online"
                  : userData.lastSeen
                  ? `Last seen ${dayjs(userData.lastSeen).fromNow()}`
                  : "Offline"
              }
              color={userData.isOnline ? "success" : "default"}
              size="small"
            />

            {/* Editable Fields */}
            <TextField
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              fullWidth
              disabled={loading}
            />
            <TextField
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              multiline
              rows={3}
              fullWidth
              disabled={loading}
            />

            {/* Read-only Fields */}
            <Box width="100%">
              <Typography variant="subtitle2" color="text.secondary">
                Phone
              </Typography>
              <Typography>{userData.phone}</Typography>
            </Box>

            <Box width="100%">
              <Typography variant="subtitle2" color="text.secondary">
                Email
              </Typography>
              <Typography>{userData.email}</Typography>
            </Box>

            <Box width="100%">
              <Typography variant="subtitle2" color="text.secondary">
                Member since
              </Typography>
              <Typography>
                {dayjs(userData.createdAt).format("DD MMM YYYY")}
              </Typography>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cropper Modal */}
      <Dialog
        open={cropModal}
        onClose={() => setCropModal(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Avatar</DialogTitle>
        <DialogContent
          sx={{
            position: "relative",
            width: "100%",
            height: 400,
            bgcolor: "black",
          }}
        >
          {selectedImage && (
            <>
              <Cropper
                image={selectedImage}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={handleCropComplete}
              />
              <Box
                sx={{
                  position: "absolute",
                  bottom: 20,
                  left: 20,
                  right: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Typography variant="caption" color="white">
                  Zoom
                </Typography>
                <Slider
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(_, val) => setZoom(val as number)}
                />
                <Typography variant="caption" color="white">
                  Rotation
                </Typography>
                <Slider
                  min={0}
                  max={360}
                  step={1}
                  value={rotation}
                  onChange={(_, val) => setRotation(val as number)}
                />
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCropModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleUploadCropped}
            disabled={loading}
          >
            {loading ? "Uploading..." : "Save Crop"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}