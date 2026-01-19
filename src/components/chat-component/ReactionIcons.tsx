/* eslint-disable @typescript-eslint/no-explicit-any */
import { EMOJIS } from "@/constant";
import { Box } from "@mui/material";
import React from "react";

const ReactionIcons = ({
  pickerCoords,
  reactionPickerRef,
  toggleReaction,
  msg,
}: any) => {
  return (
    <Box
      ref={reactionPickerRef}
      sx={{
        position: "fixed",
        top: pickerCoords.top,
        left: pickerCoords.left,
        zIndex: 1400,
        bgcolor: "white",
        borderRadius: 3,
        p: 1.5,
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        width: 240,
        boxShadow:
          "0px 4px 12px rgba(0,0,0,0.15), 0px 2px 6px rgba(0,0,0,0.1)",
        animation: "fadeIn 0.2s ease-out",
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "scale(0.9)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
      }}
    >
      {EMOJIS.map((emoji) => (
        <Box
          key={emoji}
          sx={{
            fontSize: 22,
            cursor: "pointer",
            transition: "all 0.2s ease",
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            "&:hover": {
              transform: "scale(1.3)",
              bgcolor: "rgba(0,0,0,0.05)",
            },
            "&:active": {
              transform: "scale(1.1)",
            },
          }}
          onClick={() => toggleReaction(msg, emoji)}
        >
          {emoji}
        </Box>
      ))}
    </Box>
  );
};

export default ReactionIcons;