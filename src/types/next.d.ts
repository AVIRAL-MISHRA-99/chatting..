/* eslint-disable @typescript-eslint/no-explicit-any */
import { Server as NetServer } from "http";
import { Server as SocketIOServer } from "socket.io";

declare module "http" {
  interface IncomingMessage {
    socket: any;
  }
}

declare module "next" {
  interface NextApiResponse {
    socket: {
      server: NetServer & {
        io?: SocketIOServer;
      };
    };
  }
}