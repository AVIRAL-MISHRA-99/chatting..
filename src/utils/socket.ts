/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import io from "socket.io-client";

let socket: any;

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`);

    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    return () => {
      socket.disconnect();
    };
  }, []);

  return { socket, isConnected };
}
