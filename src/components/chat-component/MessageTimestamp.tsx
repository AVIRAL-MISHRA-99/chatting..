/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";
import { motion } from "framer-motion";
import React from "react";

const MessageTimestamp = ({ isMe, msg, statusIcon }: any) => {
  const formattedTime = dayjs(msg.createdAt).format("hh:mm A"); // 12-hour format with AM/PM

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isMe ? "flex-end" : "flex-start",
        alignItems: "center",
        mt: 0.5,
        gap: 0.5,
        pr: isMe ? 0.5 : 0,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontSize: "0.7rem",
          color: isMe ? "white" : "black",
          opacity: 0.8,
          fontWeight: 500,
        }}
      >
        {formattedTime}
      </Typography>

      {isMe && (
        <motion.span
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 13,
            color: "text.secondary",
          }}
        >
          {statusIcon}
        </motion.span>
      )}
    </Box>
  );
};

export default MessageTimestamp;