import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { connectToRoom, createRoom } from "./room";
import type { RoomConnection, RoomSession, RoomState } from "./room";

export type Character = {
  name: string;
  style: string;
  class: string;
  number: number;
  background: string;
  clientId?: number;
};

export type Message = {
  from: string; // gm, client1, client2, ...
  text: string;
  senderName?: string; // only on messages restored from a saved game, where client numbers no longer match
};

export type HostSession = {
  id: string;
  name: string;
  code: string;       // ← REQUIRED
  createdAt: number;
};

export type QueueMember = {
  clientId: number;
  characterName: string;
  helperClientId?: number;
  helperCharacterName?: string;
};

export type Scenario = {
  gameName: string;
  threat: string;
  goal: string;
  objectItem: string;
  consequence: string;
  notes: string;
  tone: string;
  playerCount: number;
  maturity: string;
  difficulty: string;
  gameLength: string;
};

// Everything the devices in a session share. The host's copy is the real one:
// players send actions to the host, and the host sends the result to everyone.
type SharedState = {
  characters: Character[];
  messages: Message[];
  queue: QueueMember[];
  scenario: Scenario;
  hullIntegrity: number;
};

// What a new session can start with, e.g. from the creation wizard or a saved game
type InitialGame = Partial<Pick<SharedState, "scenario" | "characters" | "messages">>;

type Action =
  | { type: "add-character"; character: Character }
  | { type: "add-message"; message: Message }
  | { type: "set-scenario"; scenario: Scenario }
  | { type: "hull-integrity"; delta: number }
  | { type: "queue-enter"; clientId: number; characterName: string }
  | { type: "queue-leave"; clientId: number }
  | { type: "queue-help"; clientId: number; targetClientId: number }
  | { type: "queue-undo-help"; clientId: number }
  | { type: "queue-end-turn"; clientId: number };

type Session = {
  room: RoomSession;
  host: HostSession;
  clientId?: number; // players only
};

type Store = {
  characters: Character[];
  messages: Message[];
  hosts: HostSession[];
  selectedHost: string | null;
  clientId?: number; // this device's player number, undefined on the host
  queue: QueueMember[];

  scenario: Scenario;
  setScenario: (s: Scenario) => void;

  // Both reject with a message that can be shown to the user
  createHost: (name: string, initial?: InitialGame) => Promise<HostSession>;
  joinHostByCode: (code: string) => Promise<HostSession>;

  enterQueue: (member: QueueMember) => void;
  leaveQueue: (clientId: number) => void;
  helpUser: (helperClientId: number, targetClientId: number) => void;
  undoHelp: (helperClientId: number) => void;
  endTurn: (clientId: number) => void;

  addCharacter: (c: Character) => void;
  addMessage: (m: Message) => void;

  hullIntegrity: number;
  updateHullIntegrity: (delta: number) => void;
};

const GlobalContext = createContext<Store | null>(null);

// How long a player may be disconnected before losing their place in the queue
const QUEUE_GRACE_MS = 15_000;

const INITIAL_STATE: SharedState = {
  characters: [],
  messages: [],
  queue: [],
  scenario: {
    gameName: "",
    threat: "",
    goal: "",
    objectItem: "",
    consequence: "",
    notes: "",
    tone: "",
    playerCount: 4,
    maturity: "Teen",
    difficulty: "Normal",
    gameLength: "Short Campaign",
  },
  hullIntegrity: 6,
};

function withoutHelper(queue: QueueMember[], helperClientId: number): QueueMember[] {
  return queue.map((member) =>
    member.helperClientId === helperClientId
      ? { ...member, helperClientId: undefined, helperCharacterName: undefined }
      : member
  );
}

function applyAction(state: SharedState, action: Action): SharedState {
  const { queue } = state;

  switch (action.type) {
    case "add-character": {
      // A player who makes a new character replaces their old one
      const others = state.characters.filter(
        (c) => c.clientId === undefined || c.clientId !== action.character.clientId
      );
      return { ...state, characters: [...others, action.character] };
    }

    case "add-message":
      return { ...state, messages: [...state.messages, action.message] };

    case "set-scenario":
      return { ...state, scenario: action.scenario };

    case "hull-integrity":
      return { ...state, hullIntegrity: Math.max(0, state.hullIntegrity + action.delta) };

    case "queue-enter": {
      if (queue.some((member) => member.clientId === action.clientId)) return state;
      const { clientId, characterName } = action;
      return { ...state, queue: [...queue, { clientId, characterName }] };
    }

    case "queue-leave":
      return {
        ...state,
        queue: withoutHelper(queue, action.clientId).filter(
          (member) => member.clientId !== action.clientId
        ),
      };

    case "queue-help": {
      const helper = state.characters.find((c) => c.clientId === action.clientId);
      const target = queue.find((member) => member.clientId === action.targetClientId);
      // Two players can offer to help at the same moment; the first one wins
      if (!helper || !target || target.helperClientId !== undefined) return state;
      return {
        ...state,
        queue: queue.map((member) =>
          member === target
            ? { ...member, helperClientId: action.clientId, helperCharacterName: helper.name }
            : member
        ),
      };
    }

    case "queue-undo-help":
      return { ...state, queue: withoutHelper(queue, action.clientId) };

    case "queue-end-turn":
      return queue[0]?.clientId === action.clientId
        ? { ...state, queue: queue.slice(1) }
        : state;

    default:
      return state;
  }
}

// Players may only act as themselves, whatever the message says
function applyPlayerAction(state: SharedState, action: Action, senderId: number): SharedState {
  if (action.type === "set-scenario") return state;
  if (action.type === "add-character") {
    return applyAction(state, {
      ...action,
      character: { ...action.character, clientId: senderId },
    });
  }
  return applyAction(state, "clientId" in action ? { ...action, clientId: senderId } : action);
}

// sessionStorage survives a page refresh but is separate for each tab, so
// several tabs on one computer can still act as different players.
function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function getPlayerId(): string {
  let id = sessionStorage.getItem("playerId");
  if (!id) {
    // crypto.randomUUID only exists on localhost/https, not on a LAN address
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");
    sessionStorage.setItem("playerId", id);
  }
  return id;
}

export function GlobalStoreProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => load("session", null));
  const [shared, setShared] = useState<SharedState>(() => load("shared", INITIAL_STATE));
  const [roomState, setRoomState] = useState<RoomState | null>(null); // null while offline
  const [notice, setNotice] = useState("");
  const connection = useRef<RoomConnection | null>(null);

  const isHost = session?.room.role === "host";

  // Resolves once the relay has accepted this device. With keepTrying, a relay
  // that cannot be reached is retried instead of rejecting.
  const connect = (room: RoomSession, keepTrying = false): Promise<RoomState> =>
    new Promise((resolve, reject) => {
      let joined = keepTrying;

      connection.current?.close();
      const current = connectToRoom(room, {
        onRoomState: (state) => {
          joined = true;
          setRoomState(state);
          resolve(state);
        },
        onMessage: ({ type, payload, senderId }) => {
          if (room.role === "host" && type === "ACTION" && typeof senderId === "number") {
            setShared((prev) => applyPlayerAction(prev, payload as Action, senderId));
          }
          if (room.role === "player" && type === "STATE") {
            setShared(payload as SharedState);
          }
        },
        onDisconnect: () => {
          setRoomState(null);
          if (!joined) {
            current.close();
            reject(new Error("Could not reach the server. Please try again."));
          }
        },
        onRefused: (reason) => {
          setRoomState(null);
          if (joined) {
            setSession(null);
            setNotice(reason);
          }
          reject(new Error(reason));
        },
      });
      connection.current = current;
    });

  // Rejoin after a page refresh
  useEffect(() => {
    const saved = load<Session | null>("session", null);
    if (saved) connect(saved.room, true).catch(() => {}); // onRefused shows the reason
    return () => connection.current?.close();
  }, []);

  useEffect(() => {
    sessionStorage.setItem("session", JSON.stringify(session));
    sessionStorage.setItem("shared", JSON.stringify(shared));
  }, [session, shared]);

  // The host sends the latest state whenever it changes or someone connects
  useEffect(() => {
    if (isHost && roomState) connection.current?.send("STATE", shared);
  }, [isHost, roomState, shared]);

  // The host drops players who stay disconnected, so they cannot block the queue
  const missing =
    isHost && roomState
      ? shared.queue
          .flatMap((member) => [member.clientId, member.helperClientId])
          .filter((id) => id !== undefined && !roomState.players.includes(id))
          .join(",")
      : "";

  useEffect(() => {
    if (!missing) return;
    const timer = setTimeout(() => {
      setShared((prev) =>
        missing
          .split(",")
          .reduce((state, id) => applyAction(state, { type: "queue-leave", clientId: Number(id) }), prev)
      );
    }, QUEUE_GRACE_MS);
    return () => clearTimeout(timer);
  }, [missing]);

  const dispatch = (action: Action) => {
    if (isHost) setShared((prev) => applyAction(prev, action));
    else connection.current?.send("ACTION", action);
  };

  const startSession = (newSession: Session, initial?: InitialGame) => {
    setNotice("");
    setShared({ ...INITIAL_STATE, ...initial });
    setSession(newSession);
    return newSession.host;
  };

  const createHost = async (name: string, initial?: InitialGame): Promise<HostSession> => {
    const room = await createRoom().catch(() => {
      throw new Error("Could not reach the server. Please try again.");
    });
    // Leave the old session first so its state is not sent to the new room
    setSession(null);
    await connect(room);
    return startSession(
      {
        room,
        host: { id: room.code, name, code: room.code, createdAt: Date.now() },
      },
      initial
    );
  };

  const joinHostByCode = async (joinCode: string): Promise<HostSession> => {
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) throw new Error("Invalid join code");

    const room: RoomSession = { code, role: "player", secret: getPlayerId() };
    setSession(null);
    const { yourId } = await connect(room);
    return startSession({
      room,
      host: { id: code, name: "", code, createdAt: Date.now() },
      clientId: Number(yourId),
    });
  };

  let status = notice;
  if (session && !roomState) status = "Connecting…";
  else if (session && !isHost && !roomState?.hostConnected) status = "Waiting for the host to reconnect…";

  return (
    <GlobalContext.Provider
      value={{
        ...shared,
        hosts: session ? [session.host] : [],
        selectedHost: session?.host.id ?? null,
        clientId: session?.clientId,

        createHost,
        joinHostByCode,

        setScenario: (scenario) => dispatch({ type: "set-scenario", scenario }),

        enterQueue: ({ clientId, characterName }) =>
          dispatch({ type: "queue-enter", clientId, characterName }),
        leaveQueue: (clientId) => dispatch({ type: "queue-leave", clientId }),
        helpUser: (clientId, targetClientId) =>
          dispatch({ type: "queue-help", clientId, targetClientId }),
        undoHelp: (clientId) => dispatch({ type: "queue-undo-help", clientId }),
        endTurn: (clientId) => dispatch({ type: "queue-end-turn", clientId }),

        addCharacter: (character) => dispatch({ type: "add-character", character }),
        addMessage: (message) => dispatch({ type: "add-message", message }),

        updateHullIntegrity: (delta) => dispatch({ type: "hull-integrity", delta }),
      }}
    >
      {status && <div style={statusStyle} role="status">{status}</div>}
      {children}
    </GlobalContext.Provider>
  );
}

const statusStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  zIndex: 3000,
  padding: "8px",
  backgroundColor: "#B4473A",
  color: "#FFF",
  fontFamily: "Arial, sans-serif",
  textAlign: "center",
  pointerEvents: "none",
};

// eslint-disable-next-line react-refresh/only-export-components
export function useGlobalStore() {
  const ctx = useContext(GlobalContext);
  if (!ctx) throw new Error("GlobalStore used outside provider");
  return ctx;
}