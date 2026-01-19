"use client";

import { Box, Typography, Card, CardContent, Avatar, Stack, Rating } from "@mui/material";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules"; // ✅ correct import
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface Testimonial {
  name: string;
  role: string;
  review: string;
  avatar: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    name: "Aarav Sharma",
    role: "Software Engineer",
    review: "This chat app has completely changed the way my team collaborates. Smooth, fast, and very reliable!",
    avatar: "/avatars/aarav.jpg",
    rating: 5,
  },
  {
    name: "Priya Desai",
    role: "UI/UX Designer",
    review: "The interface is super clean and intuitive. I love how seamless it feels across all my devices.",
    avatar: "/avatars/priya.jpg",
    rating: 4.5,
  },
  {
    name: "Rahul Mehta",
    role: "Startup Founder",
    review: "Secure, professional, and modern. Exactly what I needed for my company’s daily communication.",
    avatar: "/avatars/rahul.jpg",
    rating: 5,
  },
  {
    name: "Sneha Kapoor",
    role: "Student",
    review: "Using this platform daily to collaborate with friends on projects. Way better than email chains!",
    avatar: "/avatars/sneha.jpg",
    rating: 4,
  },
  {
    name: "Ananya Singh",
    role: "Product Manager",
    review: "Amazing user experience, fast and reliable. Our team productivity has increased significantly!",
    avatar: "/avatars/ananya.jpg",
    rating: 5,
  },
];

export default function TestimonialsSlider() {
  return (
    <Box
      sx={{
        py: { xs: 12, md: 20 },
        px: { xs: 3, md: 8 },
        bgcolor: "#f4f6fa",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decorative blobs */}
      <Box sx={{ position: "absolute", width: 300, height: 300, bgcolor: "primary.main", opacity: 0.05, borderRadius: "50%", top: -50, left: -50 }} />
      <Box sx={{ position: "absolute", width: 400, height: 400, bgcolor: "secondary.main", opacity: 0.05, borderRadius: "50%", bottom: -100, right: -100 }} />

      {/* Section Heading */}
      <Stack spacing={2} alignItems="center" mb={10}>
        <Typography
          variant="h3"
          fontWeight="bold"
          sx={{
            background: "linear-gradient(90deg, #1976d2, #42a5f5)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textAlign: "center",
          }}
        >
          What People Say
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          maxWidth="700px"
          textAlign="center"
        >
          Loved by professionals, teams, and students around the world.
        </Typography>
      </Stack>

      {/* Swiper Slider */}
      <Swiper
        modules={[Autoplay, Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        loop
        spaceBetween={30}
        slidesPerView={1}
        breakpoints={{
          600: { slidesPerView: 2 },
          900: { slidesPerView: 3 },
        }}
        style={{ paddingBottom: "40px" }}
      >
        {testimonials.map((item, idx) => (
          <SwiperSlide key={idx}>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
            >
              <Card
                sx={{
                  borderRadius: 4,
                  p: 4,
                  minHeight: 260,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0px 12px 32px rgba(0,0,0,0.08)",
                  cursor: "pointer",
                  transition: "transform 0.3s",
                  "&:hover": {
                    transform: "scale(1.03)",
                    boxShadow: "0px 16px 40px rgba(0,0,0,0.12)",
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    mb={3}
                    sx={{ fontStyle: "italic", lineHeight: 1.6 }}
                  >
                    “{item.review}”
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar src={item.avatar} alt={item.name} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">{item.name}</Typography>
                      <Typography variant="body2" color="text.secondary">{item.role}</Typography>
                      <Rating value={item.rating} precision={0.5} readOnly size="small" />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </motion.div>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
}