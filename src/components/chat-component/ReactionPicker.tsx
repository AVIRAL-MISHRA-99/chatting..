/* eslint-disable @typescript-eslint/no-explicit-any */
import { IconButton, Box } from "@mui/material";
import React, { useRef } from "react";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";

interface ReactionPickerProps {
  handleReactionPicker: (msgId: number, anchorEl: HTMLButtonElement | null) => void;
  msg: { id: number };
}

const ReactionPicker: React.FC<ReactionPickerProps> = ({ handleReactionPicker, msg }) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  return (
    <Box sx={{ position: "absolute", top: -10, right: -10 }}>
      <IconButton
        ref={buttonRef}
        size="small"
        sx={{
          bgcolor: "white",
          boxShadow: 1,
          "&:hover": { bgcolor: "#f0f0f0" },
        }}
        onClick={() => handleReactionPicker(msg.id, buttonRef.current)}
      >
        <EmojiEmotionsIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default ReactionPicker;