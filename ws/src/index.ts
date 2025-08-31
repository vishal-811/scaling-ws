import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import { PublishMessage,  RedisConnection, subscriber } from "./redisClient";

dotenv.config();

const server = http.createServer((req, res) => {
  res.end("hi");
});

const wss = new WebSocketServer({ server });

const connections: Set<WebSocket> = new Set();

async function main() {
  const APPID = process.env.APPID;

  await RedisConnection();

  server.listen(8080, () => {
    console.log(`server ${APPID} listening on port 8080`);
  });
}

wss.on("connection", (ws:WebSocket) => {
  connections.add(ws);

  ws.on("error", (error) => {
    console.log(error);
  });

  ws.on("message", (message) => {
    console.log(`message received on server ${process.env.APPID}`, message.toString());

    PublishMessage(message);
    BroadcastMessage(message);
  });

  ws.on("close", () => {
    console.log(ws);
  });
});

process.on("SIGTERM", () => {
  console.log(`Shutdown ${process.env.APPID} server ...`);
  subscriber?.unsubscribe();
  process.exit(0);
});

export function BroadcastMessage(message: any) {
  connections.forEach((connection) => {
    if (connection.readyState === 1) {
      connection.send(JSON.stringify({ data: message }));
    }
  });
}

main();
