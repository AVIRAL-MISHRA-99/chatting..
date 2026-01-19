/* eslint-disable @typescript-eslint/no-explicit-any */
import { motion } from 'framer-motion'
import React from 'react'

const AnimatedEmoji = ({isMe, animatedReaction} : any) => {
  return (
    <motion.div
    initial={{ scale: 0, y: 0, opacity: 1 }}
    animate={{ scale: 1.5, y: -30, opacity: 0 }}
    transition={{ duration: 0.8, ease: "easeOut" }}
    style={{
      position: "absolute",
      top: -30,
      left: isMe ? "auto" : 0,
      right: isMe ? 0 : "auto",
      fontSize: 24,
      pointerEvents: "none",
      zIndex: 1000,
    }}
  >
    {animatedReaction.emoji}
  </motion.div>
  )
}

export default AnimatedEmoji