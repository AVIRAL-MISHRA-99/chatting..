/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Tooltip, Typography } from "@mui/material";
import React from "react";

interface Reaction {
  emoji: string;
  userName: string;
  userId: number;
}

interface Message {
  starredBy: any[];
  id: number;
  content: string;
  senderId: number;
  chatId: number;
  status?: "SENT" | "DELIVERED" | "READ";
  createdAt?: string;
  sender?: { id: number; fullName: string; avatarUrl?: string };
  reactions?: Reaction[];
}

interface MessageReactionsProps {
  isMe: boolean;
  msg: Message;
  toggleReaction: (msg: Message, emoji: string) => void;
}

const MessageReactions: React.FC<MessageReactionsProps> = ({
  isMe,
  msg,
  toggleReaction,
}) => {
  // Group reactions by emoji
  const groupedReactions = React.useMemo(() => {
    if (!msg.reactions) return new Map<string, string[]>();

    return msg.reactions.reduce((map: Map<string, string[]>, r) => {
      if (!map.has(r.emoji)) map.set(r.emoji, []);
      map.get(r.emoji)?.push(r.userName);
      return map;
    }, new Map<string, string[]>());
  }, [msg.reactions]);

  return (
    <Box
      sx={{
        position: "relative",
        display: "flex",
        justifyContent: isMe ? "flex-start" : "flex-end",
        mt: 0.5,
        px: 1,
        gap: 0.5,
      }}
    >
      {Array.from(groupedReactions.entries()).map(([emoji, userNames]) => (
        <Tooltip
          key={emoji}
          title={userNames.join(", ")}
          arrow
          placement={isMe ? "top-start" : "top-end"}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.3,
              px: 0.8,
              py: 0.4,
              borderRadius: "20px",
              bgcolor: isMe ? "primary.light" : "grey.300",
              color: "#000",
              fontSize: 13,
              cursor: "pointer",
              boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                transform: "scale(1.1)",
                boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
              },
            }}
            onClick={() => toggleReaction(msg, emoji)}
          >
            <Typography sx={{ lineHeight: 1.2 }}>{emoji}</Typography>
            {userNames.length > 1 && (
              <Typography sx={{ fontSize: 11, ml: 0.3, lineHeight: 1.2 }}>
                {userNames.length}
              </Typography>
            )}
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
};

export default MessageReactions;