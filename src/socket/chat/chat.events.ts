export interface ChatMessagePayload {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  createdAt?: string;
}

export interface ChatSocketData {
  userId: string;
}

export type ChatSocketAck<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface ChatClientEvents {
  "chat:join": (
    payload: { roomId: string },
    acknowledge?: (
      response: ChatSocketAck<{ roomId: string; name: string }>,
    ) => void,
  ) => void;
  "chat:leave": (
    payload: { roomId: string },
    acknowledge?: (response: ChatSocketAck<{ roomId: string }>) => void,
  ) => void;
  "chat:send": (
    payload: { roomId: string; content: string },
    acknowledge?: (response: ChatSocketAck<ChatMessagePayload>) => void,
  ) => void;
}

export interface ChatServerEvents {
  "chat:message": (message: ChatMessagePayload) => void;
  "chat:error": (payload: { error: string }) => void;
}
