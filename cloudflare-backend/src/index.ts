
import { DurableObject } from "cloudflare:workers";

interface ClientInfo {
    role: "host" | "player";
    playerId: string;
    playerName: string;
}

interface RoomState {
    queue: string[];
}

export class MyDurableObject extends DurableObject<Env> {
    constructor(ctx: DurableObjectState, env: Env) {
        super(ctx, env);
    }

    async fetch(request: Request): Promise<Response> {
        if (request.headers.get("Upgrade") !== "websocket") {
            return new Response("WebSocket connection required", {
                status: 426,
            });
        }

        const url = new URL(request.url);
        const role = url.searchParams.get("role");

        if (role !== "host" && role !== "player") {
            return new Response("Invalid role", { status: 400 });
        }

        const playerId = url.searchParams.get("playerId") ?? "";
        const playerName = url.searchParams.get("playerName") ?? "";

        if (role === "player" && (!playerId || !playerName)) {
            return new Response("Player ID and name are required", {
                status: 400,
            });
        }

        const pair = new WebSocketPair();
        const [client, server] = Object.values(pair);

        const info: ClientInfo = {
            role,
            playerId: role === "host" ? "host" : playerId,
            playerName: role === "host" ? "Host" : playerName,
        };

        this.ctx.acceptWebSocket(server);
        server.serializeAttachment(info);

        await this.broadcastRoomState();

        return new Response(null, {
            status: 101,
            webSocket: client,
        });
    }

    async webSocketMessage(
        ws: WebSocket,
        message: string | ArrayBuffer
    ): Promise<void> {
        if (typeof message !== "string") return;

        const info = ws.deserializeAttachment() as ClientInfo | null;
        if (!info || info.role !== "player") return;

        let data: { type?: string };

        try {
            data = JSON.parse(message);
        } catch {
            return;
        }

        const state =
            (await this.ctx.storage.get<RoomState>("roomState")) ?? {
                queue: [],
            };

        if (data.type === "JOIN_QUEUE") {
            if (!state.queue.includes(info.playerId)) {
                state.queue.push(info.playerId);
            }
        } else if (data.type === "LEAVE_QUEUE") {
            state.queue = state.queue.filter(
                (id) => id !== info.playerId
            );
        } else {
            return;
        }

        await this.ctx.storage.put("roomState", state);
        await this.broadcastRoomState();
    }

    async webSocketClose(
        ws: WebSocket,
        code: number,
        reason: string,
        wasClean: boolean
    ): Promise<void> {
        const info = ws.deserializeAttachment() as ClientInfo | null;

        if (info?.role === "player") {
            const state =
                (await this.ctx.storage.get<RoomState>("roomState")) ?? {
                    queue: [],
                };

            state.queue = state.queue.filter(
                (id) => id !== info.playerId
            );

            await this.ctx.storage.put("roomState", state);
        }

        await this.broadcastRoomState();
    }

    private async broadcastRoomState(): Promise<void> {
        const state =
            (await this.ctx.storage.get<RoomState>("roomState")) ?? {
                queue: [],
            };

        const sockets = this.ctx.getWebSockets();

        const players = sockets
            .map((ws) => ws.deserializeAttachment() as ClientInfo | null)
            .filter(
                (info): info is ClientInfo =>
                    info !== null && info.role === "player"
            )
            .map((info) => ({
                id: info.playerId,
                name: info.playerName,
                inQueue: state.queue.includes(info.playerId),
            }));

        const hostConnected = sockets.some((ws) => {
            const info = ws.deserializeAttachment() as ClientInfo | null;
            return info?.role === "host";
        });

        const update = JSON.stringify({
            type: "ROOM_STATE",
            payload: {
                hostConnected,
                players,
                queue: state.queue,
            },
        });

        for (const ws of sockets) {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(update);
            }
        }
    }
}

export default {
    async fetch(request, env): Promise<Response> {
        const url = new URL(request.url);

        // Basic health check
        if (url.pathname === "/" && request.method === "GET") {
            return Response.json({
                status: "Cloudflare TTRPG backend is running",
            });
        }

        // Create a room
        if (url.pathname === "/rooms" && request.method === "POST") {
            const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
            const randomBytes = crypto.getRandomValues(
                new Uint8Array(6)
            );

            const roomCode = Array.from(randomBytes)
                .map((byte) => alphabet[byte % alphabet.length])
                .join("");

            return Response.json({ roomCode });
        }

        // Connect to a room
        const match = url.pathname.match(/^\/rooms\/([A-Z0-9]+)$/);

        if (match) {
            const roomCode = match[1];

            const stub = env.MY_DURABLE_OBJECT.getByName(roomCode);
            return stub.fetch(request);
        }

        return new Response("Not found", { status: 404 });
    },
} satisfies ExportedHandler<Env>;
