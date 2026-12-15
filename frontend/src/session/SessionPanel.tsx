import { useState } from "react";
import type { FormEvent } from "react";
import { useGlobalStore } from "./GlobalStore";

/** Join code, players and chat for the current session. Works on host and player screens. */
export default function SessionPanel() {
    const { hosts, clientId, characters, messages, addMessage } = useGlobalStore();
    const [text, setText] = useState("");

    const session = hosts[0];
    if (!session) return <p>Not connected to a game. Create or join one first.</p>;

    const playerName = (id?: number) =>
        characters.find((c) => c.clientId === id)?.name || `Player ${id}`;

    const senderName = (from: string) =>
        from.startsWith("client") ? playerName(Number(from.slice(6))) : "GM";

    const handleSend = (event: FormEvent) => {
        event.preventDefault();
        if (!text.trim()) return;
        addMessage({ from: clientId === undefined ? "gm" : `client${clientId}`, text: text.trim() });
        setText("");
    };

    return (
        <section>
            {session.name && <h2>{session.name}</h2>}
            <p>Join code: <strong>{session.code}</strong></p>

            <h3>Players</h3>
            <ul>
                {characters.map((c, i) => (
                    <li key={c.clientId ?? `saved-${i}`}>{playerName(c.clientId)}: {c.style} {c.class}</li>
                ))}
            </ul>

            <h3>Chat</h3>
            <div role="log">
                {messages.map((m, i) => (
                    <p key={i}><strong>{m.senderName ?? senderName(m.from)}:</strong> {m.text}</p>
                ))}
            </div>
            <form onSubmit={handleSend}>
                <input
                    aria-label="Message"
                    placeholder="Message"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <button type="submit">Send</button>
            </form>
        </section>
    );
}