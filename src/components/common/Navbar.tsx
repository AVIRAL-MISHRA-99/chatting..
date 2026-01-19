"use client";

import React, { useState, useEffect } from "react";
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Dialog,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useSession, signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import ChatLogin from "../authentication/Login";
import ChatSignup from "../authentication/Signup";
import { motion } from "framer-motion";

const navItems = ["Home", "About", "Features", "Blog"];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const [openSignin, setOpenSignin] = useState(false);
  const [openSignup, setOpenSignup] = useState(false);
  const router = useRouter();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openUserMenu = Boolean(anchorEl);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  useEffect(() => {
    if (session) {
      setOpenSignin(false);
      router.push("/chat");
    }
  }, [session, router]);

  const handleAvatarClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorEl(null);

  const drawer = (
  <Box
    sx={{
      width: 280,
      height: "100%",
      bgcolor: "#fff",
      display: "flex",
      flexDirection: "column",
      px: 2,
      py: 3,
      boxShadow: "4px 0 20px rgba(0,0,0,0.08)",
      borderTopRightRadius: 16,
      borderBottomRightRadius: 16,
    }}
  >
    {/* Logo & Brand */}
    <Box sx={{ textAlign: "center", mb: 4 }}>
      <Avatar
        src="/output.png"
        alt="Logo"
        sx={{ width: 44, height: 44, mb: 1, mx: "auto", cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
      />
      <Typography
        variant="h5"
        sx={{
          fontWeight: "bold",
          letterSpacing: 1.5,
          color: "#1976d2",
        }}
      >
        Chat Flow
      </Typography>
    </Box>

    {/* Navigation Items */}
    <List sx={{ flexGrow: 1 }}>
      {navItems.map((item, index) => (
        <motion.div
          key={item}
          whileHover={{ x: 5 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => {
                router.push(item === "Home" ? "/" : `/${item.toLowerCase()}`);
                setMobileOpen(false);
              }}
              sx={{
                borderRadius: 3,
                my: 0.5,
                px: 3,
                py: 1.2,
                fontWeight: 500,
                fontSize: "1rem",
                color: "#333",
                background: "transparent",
                transition: "all 0.3s ease",
                "&:hover": {
                  background: "linear-gradient(90deg, rgba(25,118,210,0.1), rgba(25,118,210,0.15))",
                  color: "#1976d2",
                  transform: "translateX(5px)",
                },
              }}
            >
              <ListItemText primary={item} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
        </motion.div>
      ))}
    </List>

    <Divider sx={{ my: 3, bgcolor: "#e0e0e0" }} />

    {/* Auth Buttons */}
    {session ? (
      <ListItem disablePadding>
        <ListItemButton
          onClick={() => signOut()}
          sx={{
            borderRadius: 3,
            py: 1.5,
            background: "linear-gradient(135deg, #e53935, #ef5350)",
            color: "#fff",
            fontWeight: 600,
            "&:hover": {
              background: "linear-gradient(135deg, #d32f2f, #e53935)",
            },
          }}
        >
          <ListItemText primary="Sign Out" primaryTypographyProps={{ textAlign: "center" }} />
        </ListItemButton>
      </ListItem>
    ) : (
      <>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => setOpenSignin(true)}
            sx={{
              borderRadius: 3,
              py: 1.5,
              mb: 1,
              background: "linear-gradient(135deg, #1976d2, #42a5f5)",
              color: "#fff",
              fontWeight: 600,
              "&:hover": {
                background: "linear-gradient(135deg, #1565c0, #1e88e5)",
              },
            }}
          >
            <ListItemText primary="Sign In" primaryTypographyProps={{ textAlign: "center" }} />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => setOpenSignup(true)}
            sx={{
              borderRadius: 3,
              py: 1.5,
              border: "1px solid #1976d2",
              color: "#1976d2",
              fontWeight: 600,
              "&:hover": {
                background: "rgba(25,118,210,0.1)",
              },
            }}
          >
            <ListItemText primary="Sign Up" primaryTypographyProps={{ textAlign: "center" }} />
          </ListItemButton>
        </ListItem>
      </>
    )}
  </Box>
);

  const pathname = usePathname();

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: "#1976d2",
          boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Toolbar>
          <Avatar
            src="/output.png"
            alt="Logo"
            sx={{ width: 36, height: 36, mr: 1, cursor: "pointer" }}
            onClick={() => router.push("/")}
          />
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: "bold",
              letterSpacing: 1,
              cursor: "pointer",
              userSelect: "none",
            }}
            onClick={() => router.push("/")}
          >
            Chat Flow
          </Typography>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}>
            {navItems.map((item) => {
              const active = pathname.includes(item.toLowerCase());
              return (
                <Button
                  key={item}
                  onClick={() => router.push(item==="Home" ? '/' : `/${item.toLowerCase()}`)}
                  sx={{
                    color: "#fff",
                    mx: 1.5,
                    fontWeight: 500,
                    position: "relative",
                    overflow: "hidden",
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      width: "100%",
                      height: 2,
                      background: "linear-gradient(90deg,#ff6a00,#ffb347)",
                      transform: active ? "scaleX(1)" : "scaleX(0)",
                      transformOrigin: "left",
                      transition: "transform 0.3s ease",
                    },
                    "&:hover::after": { transform: "scaleX(1)" },
                  }}
                >
                  {item}
                </Button>
              );
            })}

            {session ? (
              <>
                <Tooltip title="Account settings">
                  <IconButton onClick={handleAvatarClick} sx={{ ml: 2 }}>
                    <Avatar src={session.user?.avatarUrl || undefined} alt={session.user?.name || "User"} />
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorEl}
                  open={openUserMenu}
                  onClose={handleCloseUserMenu}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  <MenuItem
                    onClick={() => {
                      handleCloseUserMenu();
                      router.push("/profile");
                    }}
                  >
                    Profile
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      handleCloseUserMenu();
                      signOut();
                    }}
                  >
                    Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  variant="contained"
                  sx={{
                    ml: 2,
                    bgcolor: "#fff",
                    color: "#1976d2",
                    fontWeight: "bold",
                    "&:hover": { bgcolor: "#f0f0f0" },
                  }}
                  onClick={() => setOpenSignin(true)}
                >
                  Login
                </Button>
                <Button
                  variant="outlined"
                  sx={{
                    ml: 1,
                    borderColor: "#fff",
                    color: "#fff",
                    fontWeight: 500,
                    "&:hover": { borderColor: "#f0f0f0", backgroundColor: "rgba(255,255,255,0.1)" },
                  }}
                  onClick={() => setOpenSignup(true)}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>

          {/* Mobile Menu Button */}
          <IconButton
            color="inherit"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="right" open={mobileOpen} onClose={handleDrawerToggle}>
        {drawer}
      </Drawer>

      {/* Login Modal */}
      <Dialog open={openSignin} onClose={() => setOpenSignin(false)} maxWidth="xs" fullWidth>
        <ChatLogin onClose={() => setOpenSignin(false)} />
      </Dialog>

      {/* Signup Modal */}
      <Dialog open={openSignup} onClose={() => setOpenSignup(false)} maxWidth="xs" fullWidth>
        <ChatSignup onClose={() => setOpenSignup(false)} />
      </Dialog>
    </>
  );
}