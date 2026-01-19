/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Stack,
  Avatar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Badge,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import PeopleIcon from "@mui/icons-material/People";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import LogoutIcon from "@mui/icons-material/Logout";
import BlockIcon from "@mui/icons-material/Block";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { signOut } from "next-auth/react";
import AddFriend from "../chat-section/AddFriend";
import FriendRequests from "../chat-section/FriendRequest";
import AboutMeModal from "../Profile/AboutMe";
import NotificationModal from "../chat-section/NotificationModal";
import { useSocket } from "@/utils/socket";
import BlockedUsersModal from "../chat-section/BlockedUserModal";
import { Star } from "@mui/icons-material";
import StarredMessagesModal from "../Modals/StarredMessages";

const ChatSidebarHeader = ({ userData }: any) => {
  const [anchorOptions, setAnchorOptions] = useState<null | HTMLElement>(null);
  const [openAbout, setOpenAbout] = useState(false);
  const [openFriend, setOpenFriend] = useState(false);
  const [openAddFriend, setOpenAddFriend] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState<any[]>([]);
  const { socket } = useSocket();
  const [openStarred, setOpenStarred] = useState(false); 
const [openBlocked, setOpenBlocked] = useState(false);

useEffect(() => {
  socket?.on("unreadMessages", (messages: any[]) => setUnreadMessages(messages));
  return () => socket?.off("unreadMessages");
}, [socket]);

  // Listen for unread messages via socket
  useEffect(() => {
    if (!socket) return;

    const handleUnread = (data: any[]) => {
      setUnreadMessages(data);
    };

    socket.on("unreadMessages", handleUnread);

    return () => {
      socket.off("unreadMessages", handleUnread);
    };
  }, [socket]);

  return (
    <Box
      sx={{
        p: 3,
        background: "linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
      }}
    >
      {/* User Info */}
      <Stack direction="row" alignItems="center" spacing={2}>
        <Avatar
          src={userData?.avatarUrl || undefined}
          sx={{ width: 44, height: 44, bgcolor: "primary.main", fontWeight: 600 }}
        >
          {!userData?.avatarUrl && userData?.fullName?.[0]}
        </Avatar>
        <Typography variant="h6" fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
          {userData?.fullName || "User"}
        </Typography>
      </Stack>

      {/* Menu Button */}
      <IconButton
        size="small"
        sx={{
          color: "white",
          "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
          transition: "all 0.2s",
        }}
        onClick={(e) => setAnchorOptions(e.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>

      {/* Menu */}
      <Menu
        anchorEl={anchorOptions}
        open={Boolean(anchorOptions)}
        onClose={() => setAnchorOptions(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { minWidth: 220 } }}
      >
        <MenuItem
          onClick={() => {
            setOpenAbout(true);
            setAnchorOptions(null);
          }}
        >
          <ListItemIcon>
            <AccountCircleIcon fontSize="small" />
          </ListItemIcon>
          About Me
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            setOpenFriend(true);
            setAnchorOptions(null);
          }}
        >
          <ListItemIcon>
            <PeopleIcon fontSize="small" />
          </ListItemIcon>
          Friend Requests
        </MenuItem>

        <MenuItem
          onClick={() => {
            setOpenAddFriend(true);
            setAnchorOptions(null);
          }}
        >
          <ListItemIcon>
            <PersonAddIcon fontSize="small" />
          </ListItemIcon>
          Add Friend
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            setOpenNotifications(true);
            setAnchorOptions(null);
          }}
        >
          <ListItemIcon>
            <Badge
              badgeContent={unreadMessages.length}
              color="error"
              sx={{ "& .MuiBadge-badge": { fontSize: 12 } }}
            >
              <NotificationsIcon fontSize="small" />
            </Badge>
          </ListItemIcon>
          Notifications
        </MenuItem>

        <MenuItem onClick={() => { setOpenStarred(true); setAnchorOptions(null); }}>
          <ListItemIcon><Star fontSize="small" /></ListItemIcon>
          Starred Messages
        </MenuItem>

        <MenuItem onClick={() => {
           setOpenBlocked(true);
           setAnchorOptions(null)}}>
          <ListItemIcon>
            <BlockIcon fontSize="small" />
          </ListItemIcon>
          Blocked Users
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            signOut({ callbackUrl: "/" });
            setAnchorOptions(null);
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      {/* Modals */}
      <FriendRequests open={openFriend} onClose={() => setOpenFriend(false)} />
      <AddFriend open={openAddFriend} onClose={() => setOpenAddFriend(false)} />
      {userData && (
        <AboutMeModal
          open={openAbout}
          onClose={() => setOpenAbout(false)}
          userData={userData}
          onUpdate={(updated: any) => socket?.emit("updateAboutMe", updated)}
        />
      )}

      <NotificationModal
  open={openNotifications}
  onClose={() => setOpenNotifications(false)}
  unreadMessages={unreadMessages}
/>
    
{userData && (<BlockedUsersModal
  open={openBlocked}
  onClose={() => setOpenBlocked(false)}
  userId={userData.id}
/>)}

  {userData && (
    <StarredMessagesModal 
    open={openStarred} 
    onClose={() => setOpenStarred(false)}/>
  )}
    </Box>
  );
};

export default ChatSidebarHeader;