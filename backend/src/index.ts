import { DurableObject } from "cloudflare:workers";

/**
 * Message relay for one campaign room. It only moves messages between devices;
 * the host's browser owns the campaign state.
 *
 * Devices send:    { type, payload, recipientId? }
 * Devices receive: { type, payload, senderId }
 *
 * - A player's message always goes to the host.
 * - The host's message goes to the player in recipientId, or to every player
 *   when recipientId is omitted.
 * - senderId is filled in here ("host", or the player's number), so a device
 *   cannot pretend to be another one.
 * - ROOM_STATE is sent by the relay itself whenever someone connects or leaves.
 */

const MAX_PLAYERS = 6;
const ROOM_LIFETIME_MS = 24 * 60 * 60 * 1000;

// Close codes the frontend understands (see frontend/src/session/room.ts)
const CLOSE_REPLACED = 4001;
const CLOSE_FORBIDDEN = 4003;
const CLOSE_NOT_FOUND = 4004;
const CLOSE_FULL = 4009;

type DeviceId = "host" | number;

interface RoomRecord {
    hostToken: string;
    // Index + 1 is the player's number. Keeping the list lets a player who
    // reconnects get the same number back.
    playerIds: string[];
}

export class MyDurableObject extends DurableObject<Env> {
    /** Returns false if the room code is already in use. */
    async createRoom(hostToken: string): Promise<boolean> {
        if (await this.ctx.storage.get("room")) return false;

        const room: RoomRecord = { hostToken, playerIds: [] };
        await this.ctx.storage.put("room", room);
        await this.ctx.storage.setAlarm(Date.now() + ROOM_LIFETIME_MS);
        return true;
    }

    /** Deletes the room once nobody is using it any more. */
    async alarm(): Promise<void> {
        if (this.openSockets().length > 0) {
            await this.ctx.storage.setAlarm(Date.now() + ROOM_LIFETIME_MS);
        } else {
            await this.ctx.storage.deleteAll();
        }
    }

    async fetch(request: Request): Promise<Response> {
        if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
            return new Response("WebSocket connection required", {
                status: 426,
            });
        }

        const params = new URL(request.url).searchParams;
        const role = params.get("role");
        const playerId = params.get("playerId") ?? "";

        if (role !== "host" && role !== "player") {
            return new Response("Invalid role", { status: 400 });
        }
        if (role === "player" && (!playerId || playerId.length > 64)) {
            return new Response("Player ID is required", { status: 400 });
        }

        const room = await this.ctx.storage.get<RoomRecord>("room");
        if (!room) return this.reject(CLOSE_NOT_FOUND, "Room not found");

        let id: DeviceId;

        if (role === "host") {
            if (params.get("token") !== room.hostToken) {
                return this.reject(CLOSE_FORBIDDEN, "Not the host of this room");
            }
            id = "host";
        } else {
            let index = room.playerIds.indexOf(playerId);
            if (index === -1) {
                if (room.playerIds.length >= MAX_PLAYERS) {
                    return this.reject(CLOSE_FULL, "Session full");
                }
                index = room.playerIds.push(playerId) - 1;
                await this.ctx.storage.put("room", room);
            }
            id = index + 1;
        }

        // A device that reconnects replaces its old connection
        for (const ws of this.openSockets()) {
            if (ws.deserializeAttachment() === id) {
                ws.close(CLOSE_REPLACED, "Connected from somewhere else");
            }
        }

        const { 0: client, 1: server } = new WebSocketPair();
        this.ctx.acceptWebSocket(server);
        server.serializeAttachment(id);
        this.broadcastRoomState();

        return new Response(null, { status: 101, webSocket: client });
    }

    async webSocketMessage(
        ws: WebSocket,
        message: string | ArrayBuffer
    ): Promise<void> {
        if (typeof message !== "string") return;

        let data: { type?: unknown; payload?: unknown; recipientId?: unknown };
        try {
            data = JSON.parse(message);
        } catch {
            return;
        }
        if (typeof data?.type !== "string" || data.type === "ROOM_STATE") return;

        const senderId = ws.deserializeAttachment() as DeviceId;
        const relayed = JSON.stringify({
            type: data.type,
            payload: data.payload,
            senderId,
        });

        for (const socket of this.openSockets()) {
            const id = socket.deserializeAttachment() as DeviceId;
            const isRecipient =
                senderId === "host"
                    ? id !== "host" &&
                      (data.recipientId === undefined || data.recipientId === id)
                    : id === "host";

            if (isRecipient) socket.send(relayed);
        }
    }

    async webSocketClose(ws: WebSocket): Promise<void> {
        this.broadcastRoomState(ws);
    }

    async webSocketError(ws: WebSocket): Promise<void> {
        this.broadcastRoomState(ws);
    }

    private openSockets(except?: WebSocket): WebSocket[] {
        return this.ctx
            .getWebSockets()
            .filter((ws) => ws !== except && ws.readyState === WebSocket.OPEN);
    }

    /** Tells every device who is connected, and what its own ID is. */
    private broadcastRoomState(closing?: WebSocket): void {
        const sockets = this.openSockets(closing);
        const ids = sockets.map((ws) => ws.deserializeAttachment() as DeviceId);
        const hostConnected = ids.includes("host");
        const players = ids.filter((id) => id !== "host").sort();

        sockets.forEach((ws, i) =>
            ws.send(
                JSON.stringify({
                    type: "ROOM_STATE",
                    payload: { yourId: ids[i], hostConnected, players },
                    senderId: "relay",
                })
            )
        );
    }

    /**
     * Browsers hide the HTTP status of a failed WebSocket, so the connection is
     * accepted and closed straight away with a code the frontend can read.
     */
    private reject(code: number, reason: string): Response {
        const { 0: client, 1: server } = new WebSocketPair();
        server.accept();
        server.close(code, reason);
        return new Response(null, { status: 101, webSocket: client });
    }
}

function generateRoomCode(): string {
    // No I, O, 0 or 1: they are easy to mix up when typing a code
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (byte) => alphabet[byte % alphabet.length]
    ).join("");
}

export default {
    async fetch(request, env): Promise<Response> {
        const url = new URL(request.url);

        // Basic health check
        if (url.pathname === "/health" && request.method === "GET") {
            return Response.json({
                status: "Cloudflare TTRPG backend is running",
            });
        }

        // Create a room. Only the creator gets hostToken, so players who know
        // the room code cannot connect as the host.
        if (url.pathname === "/rooms" && request.method === "POST") {
            const hostToken = crypto.randomUUID();
            let roomCode: string;
            do {
                roomCode = generateRoomCode();
            } while (
                !(await env.MY_DURABLE_OBJECT.getByName(roomCode).createRoom(
                    hostToken
                ))
            );

            return Response.json({ roomCode, hostToken });
        }

        // Connect to a room
        const match = url.pathname.match(/^\/rooms\/([A-Z0-9]{6})$/);
        if (match) {
            return env.MY_DURABLE_OBJECT.getByName(match[1]).fetch(request);
        }

        return new Response("Not found", { status: 404 });
    },
} satisfies ExportedHandler<Env>;
