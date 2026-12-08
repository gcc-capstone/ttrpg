// WebSocket connection to a campaign room on the Cloudflare relay.
// The message format is described in cloudflare-backend/src/index.ts.

export type RoomSession = {
  code: string;
  role: "host" | "player";
  secret: string; // host: token from createRoom(), player: this device's ID
};

export type RoomState = {
  yourId: "host" | number;
  hostConnected: boolean;
  players: number[]; // connected players
};

export type RoomMessage = {
  type: string;
  payload: unknown;
  senderId: "host" | "relay" | number;
};

type Handlers = {
  onRoomState: (state: RoomState) => void;
  onMessage: (message: RoomMessage) => void;
  onDisconnect: () => void; // connection dropped, reconnecting
  onRefused: (reason: string) => void; // closed for good, not reconnecting
};

export type RoomConnection = {
  send: (type: string, payload: unknown, recipientId?: number) => void;
  close: () => void;
};

const REFUSED_CODES: Record<number, string> = {
  4001: "This session was opened in another tab or device.",
  4003: "You are not the host of this lobby.",
  4004: "Invalid join code",
  4009: "Session full",
};

const MAX_RETRY_MS = 10_000;

export async function createRoom(): Promise<RoomSession> {
  const response = await fetch("/rooms", { method: "POST" });
  if (!response.ok) throw new Error("Failed to create room");

  const data: { roomCode: string; hostToken: string } = await response.json();
  return { code: data.roomCode, role: "host", secret: data.hostToken };
}

export function connectToRoom(session: RoomSession, handlers: Handlers): RoomConnection {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const params = new URLSearchParams({
    role: session.role,
    [session.role === "host" ? "token" : "playerId"]: session.secret,
  });
  const url = `${protocol}//${window.location.host}/rooms/${session.code}?${params}`;

  let socket: WebSocket | undefined;
  let closed = false;
  let ready = false; // the other side can receive messages
  let retryMs = 500;
  let retryTimer: number | undefined;
  let outbox: string[] = []; // player messages waiting for the host

  const open = () => {
    const ws = new WebSocket(url);
    socket = ws;

    ws.onmessage = (event) => {
      if (closed) return;
      const message: RoomMessage = JSON.parse(event.data);

      if (message.type === "ROOM_STATE") {
        const state = message.payload as RoomState;
        retryMs = 500;
        ready = session.role === "host" || state.hostConnected;
        if (ready) {
          outbox.forEach((data) => ws.send(data));
          outbox = [];
        }
        handlers.onRoomState(state);
      } else {
        handlers.onMessage(message);
      }
    };

    ws.onclose = (event) => {
      if (closed) return;
      ready = false;

      const refused = REFUSED_CODES[event.code];
      if (refused) {
        closed = true;
        handlers.onRefused(refused);
        return;
      }

      handlers.onDisconnect();
      retryTimer = window.setTimeout(open, retryMs);
      retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
    };
  };

  // Not immediately: React StrictMode mounts twice in development, and messages
  // sent to the first, discarded connection would be lost
  retryTimer = window.setTimeout(open, 0);

  return {
    send: (type, payload, recipientId) => {
      const data = JSON.stringify({ type, payload, recipientId });
      if (ready && socket?.readyState === WebSocket.OPEN) {
        socket.send(data);
      } else if (session.role === "player") {
        // The host re-sends its full state on reconnect, so only players queue
        outbox.push(data);
      }
    },
    close: () => {
      closed = true;
      window.clearTimeout(retryTimer);
      socket?.close();
    },
  };
}
