/* eslint-disable @typescript-eslint/no-explicit-any */
import { formatDateHeader } from '@/constant'
import { Divider, Typography } from '@mui/material'
import React from 'react'

const DateHeader = ({msg} : any) => {
  return (
    <Divider sx={{ my: 2 }}>
    <Typography
     variant="caption"
     sx={{
       px: 2,
       py: 0.5,
       bgcolor: "#e0e0e0",
       borderRadius: 2,
       fontSize: "0.75rem",
     }}
    >
    {formatDateHeader(msg.createdAt!)}
    </Typography>
    </Divider>
  )
}

export default DateHeader