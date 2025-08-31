import { createClient } from "redis";
import type { RedisClientType } from "redis";
import { BroadcastMessage } from "./index";

export let publisher: RedisClientType | null = null;
export let subscriber: RedisClientType | null = null;

export const RedisConnection = async () => {
  publisher = createClient({
    url: "redis://localhost:6379",
  });
  subscriber = createClient({
    url: "redis://localhost:6379",
  });

  try {
    await publisher.connect();
    await subscriber.connect();

    subscriber.subscribe("LIVE_CHAT", (message) => {
      console.log(`message Recevied on the server ${process.env.APPID}`);
      BroadcastMessage(message);
    });

    console.log(
      `server ${process.env.APPID} connected successfully to the redis`
    );
  } catch (error) {
    console.log(`server ${process.env.APPID} failed to connect to the redis`);
  }
};

export function PublishMessage(message: any) {
  publisher!.publish("LIVE_CHAT", message);
}
