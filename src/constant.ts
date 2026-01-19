/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import isToday from "dayjs/plugin/isToday";
import isYesterday from "dayjs/plugin/isYesterday";

dayjs.extend(isToday);
dayjs.extend(isYesterday);

dayjs.extend(isToday);

export function timeAgoIST(utcDate?: any) {
  if (!utcDate) return "Unknown";

  // Convert string to Date if needed
  const date = typeof utcDate === "string" ? new Date(utcDate) : utcDate;

  // Convert to IST (UTC + 5:30)
  const istOffset = 5.5 * 60; // minutes
  const istDate = new Date(date.getTime() + istOffset * 60 * 1000);

  const now = new Date();
  const diffMs = now.getTime() - istDate.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

  // Older than a week, return full date in IST
  const year = istDate.getFullYear();
  const month = String(istDate.getMonth() + 1).padStart(2, "0");
  const day = String(istDate.getDate()).padStart(2, "0");
  const hours = String(istDate.getHours()).padStart(2, "0");
  const minutes = String(istDate.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// --- helper function ---
export const groupMessagesByDate = (messages: any[]) => {
  const grouped: { [key: string]: any[] } = {};

  messages.forEach((msg) => {
    const date = dayjs(msg.createdAt || new Date());

    let key = date.format("DD MMM YYYY");

    if (date.isToday()) key = "Today";
    else if (date.isYesterday()) key = "Yesterday";

    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(msg);
  });

  return grouped;
};

export default function getCroppedImg(imageSrc: string, pixelCrop: any): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Canvas is empty"));
        resolve(blob);
      }, "image/jpeg");
    };
    image.onerror = (err) => reject(err);
  });
}

export const formatDateHeader = (date: string) => {
  const today = dayjs();
  const msgDate = dayjs(date);

  if (msgDate.isSame(today, "day")) return "Today";
  if (msgDate.isSame(today.subtract(1, "day"), "day")) return "Yesterday";
  return msgDate.format("DD MMM YYYY");
};

export function formatLastSeen(lastSeen: string | null | undefined): string {
  if (!lastSeen) return "Offline";

  const date = dayjs(lastSeen);
  if (date.isToday()) {
    return `Last seen: ${date.format("hh:mm A")}`;
  } else {
    return `Last seen: ${date.format("MMM D, YYYY hh:mm A")}`;
  }
}

export function formatLastSeenDynamic(lastSeen: string | null | undefined): string {
  if (!lastSeen) return "Offline";

  const date = dayjs(lastSeen);
  const now = dayjs();

  if (date.isAfter(now)) return "Offline"; // future timestamp fallback
  const diffMinutes = now.diff(date, "minute");

  if (diffMinutes < 1) return "Last seen just now";
  if (diffMinutes < 60) return `Last seen ${diffMinutes} minute${diffMinutes > 1 ? "s" : ""} ago`;
  if (date.isToday()) return `Last seen today at ${date.format("hh:mm A")}`;
  return `Last seen on ${date.format("MMM D, YYYY hh:mm A")}`;
}

export const EMOJIS = ["😀", "😂", "😍", "😎", "👍", "🙏", "🔥", "❤️", "🎉", "😢"];
