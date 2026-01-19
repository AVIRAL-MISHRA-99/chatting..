/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { IconButton, Dialog } from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import VoiceCall from "../chat-component/VoiceCall";

interface VoiceCallModalProps {
  userId: number;
  friendId: number;
  friendName?: string;
  friendAvatar?: string;
}

export default function VoiceCallModal({ userId, friendId, friendName, friendAvatar }: VoiceCallModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton onClick={() => setOpen(true)} color="primary" size="small">
        <PhoneIcon />
      </IconButton>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
      >
        <VoiceCall
          userId={userId}
          friendId={friendId}
          friendName={friendName}
          friendAvatar={friendAvatar}
          open={open}
          setOpen={setOpen}
        />
      </Dialog>
    </>
  );
}