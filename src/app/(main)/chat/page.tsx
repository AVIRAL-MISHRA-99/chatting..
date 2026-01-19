/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import io from "socket.io-client";
import dynamic from "next/dynamic";
import SelectFile from "@/components/chat-section/SelectFile";

// Dynamically import browser-only components
const ChatSidebar = dynamic(() => import("@/components/chat-section/ChatSidebar"), { ssr: false });
const ChatSection = dynamic(() => import("@/components/chat-section/ChatSection"), { ssr: false });
const VoiceCallModal = dynamic(() => import("@/components/Modals/VoiceCallModal"), { ssr: false });

let socket: any;

export default function ChatPage() {
  const [activeFriend, setActiveFriend] = useState<any>(null);

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        bgcolor: "background.default",
        position: "relative",
      }}
    >
      {/* Sidebar */}
      <ChatSidebar onSelectFriend={setActiveFriend} />

      {/* Chat Section */}
      <Box sx={{ flexGrow: 1, display: "flex" }}>
        {activeFriend ? (
          <ChatSection friend={activeFriend} />
        ) : (
          <SelectFile />
        )}
      </Box>
    </Box>
  );
}