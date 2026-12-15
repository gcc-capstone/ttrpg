import type React from "react";
import { useGlobalStore } from "./GlobalStore";

/** The game settings chosen in the creation wizard. Reads the shared scenario, so it also works on player screens. */
export default function ScenarioSummary() {
    const { scenario } = useGlobalStore();

    const rows: [string, string | number][] = [
        ["Threat", scenario.threat],
        ["Wants to", scenario.goal],
        ["Object", scenario.objectItem],
        ["Consequence", scenario.consequence],
        ["Players", scenario.playerCount],
        ["Game length", scenario.gameLength],
        ["Difficulty", scenario.difficulty],
        ["Maturity", scenario.maturity],
        ["Tone", scenario.tone],
    ];

    if (scenario.notes) rows.push(["Notes", scenario.notes]);

    return (
        <section style={sectionStyle}>
            <h4 style={headingStyle}>Game Settings</h4>
            {rows.map(([label, value]) => (
                <p key={label} style={rowStyle}>
                    <strong>{label}:</strong> {value || "Not specified"}
                </p>
            ))}
        </section>
    );
}

const sectionStyle: React.CSSProperties = { fontSize: "0.8em" };
const headingStyle: React.CSSProperties = { margin: "12px 0 4px" };
const rowStyle: React.CSSProperties = { margin: "2px 0" };