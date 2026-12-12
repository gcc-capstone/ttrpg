import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGlobalStore } from "./GlobalStore";
import { scenarioSentence } from "./ScenarioOption";



export default function HostScreen() {
  const navigate = useNavigate();
  const {
    characters,
    messages,
    createHost,
    queue,
    selectedHost,
    hosts,
    hullIntegrity,
    scenario,
    setScenario,
  } = useGlobalStore();

  // After a page refresh, go back to the game instead of the create screen
  const [mode, setMode] = useState<"create" | "edit" | "play">(() =>
    sessionStorage.getItem("startedCampaign") === selectedHost ? "play" : "create"
  );
  const [tone, setTone] = useState<string>("");
  const chatLogRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  // Follow new messages only if the host hasn't scrolled up to read older ones
  const handleChatScroll = () => {
    const log = chatLogRef.current;
    if (!log) return;
    stickToBottom.current = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  };

  useEffect(() => {
    const log = chatLogRef.current;
    if (log && stickToBottom.current) log.scrollTop = log.scrollHeight;
  }, [messages, mode]);
  const gameOver = hullIntegrity <= 0 || hullIntegrity >= 12;
  const won = hullIntegrity >= 12;

  const host = hosts.find(h => h.id === selectedHost);


  if (gameOver) {
    return <div style={{minHeight:"100vh",background:"#000",color:"#fff",display:"grid",placeItems:"center",fontFamily:"Arial"}}>
      <div style={{background:"#111",border:`2px solid ${won ? "#4CC9A3" : "#B4473A"}`,borderRadius:12,padding:40,textAlign:"center"}}>
        <h1 style={{color:won ? "#4CC9A3" : "#B4473A"}}>{won ? "VICTORY" : "DEFEAT"}</h1>
        <h2 style={{color:"#fff"}}>{won ? "The Crew Wins!" : "The Ship Was Destroyed"}</h2>
        <button onClick={() => navigate("/lobby")} style={{marginTop:18,padding:"12px 22px",background:"#4CC9A3",color:"#000",border:0,borderRadius:8,fontWeight:700,cursor:"pointer"}}>Back to Lobby</button>
      </div>
    </div>;
  }

  // Dropdown card styled like the ones on the Scenario Setup screen
  const settingCard = (
    label: string,
    value: string | number,
    options: (string | number)[],
    onChange: (value: string) => void
  ) => (
    <div style={styles.settingCard}>
      <label style={styles.settingLabel}>{label}</label>
      <select
        style={styles.settingSelect}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );

  // Maturity, difficulty and game length — shared by the create and settings screens
  const settingDropdowns = (
    <>
      {settingCard("MATURITY", scenario.maturity, MATURITY_OPTIONS, (v) =>
        setScenario({ ...scenario, maturity: v })
      )}
      {settingCard("DIFFICULTY", scenario.difficulty, DIFFICULTY_OPTIONS, (v) =>
        setScenario({ ...scenario, difficulty: v })
      )}
      {settingCard("GAME LENGTH", scenario.gameLength, GAME_LENGTH_OPTIONS, (v) =>
        setScenario({ ...scenario, gameLength: v })
      )}
    </>
  );

  if (mode === "create") {
    return (
      <div style={styles.createPage}>
        <h1 style={styles.createHeading}>Create Your Campaign</h1>

        <label style={styles.label}>
          Tone (optional)
          <input
            style={styles.input}
            placeholder="Ex. Lighthearted"
            value={tone}
            onChange={(e) =>
              setTone(e.target.value)
            }
          />
        </label>

        <div style={styles.settingGrid}>
          {settingDropdowns}
        </div>

        <button
          style={styles.createButton}
          onClick={() => {
            sessionStorage.setItem("startedCampaign", selectedHost ?? "");
            setMode("play");
          }}
        >
          Start Campaign
        </button>
      </div>
    );
  }

  if (mode === "edit") {
    return (
      <div style={styles.createPage}>
        <h1 style={styles.createHeading}>Campaign Settings</h1>

        <label style={styles.label}>
          Tone (optional)
          <input
            style={styles.input}
            placeholder="Ex. Lighthearted"
            value={tone}
            onChange={(e) =>
              setTone(e.target.value)
            }
          />
        </label>

        <div style={styles.settingGrid}>
          {settingDropdowns}
          {settingCard("NUMBER OF PLAYERS", scenario.playerCount, [1, 2, 3, 4, 5, 6], (v) =>
            setScenario({ ...scenario, playerCount: Number(v) })
          )}
        </div>

        <button style={styles.createButton} onClick={() => setMode("play")}>
          Save & Return
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* LEFT SIDE — angled portraits */}
      <div style={styles.leftColumn}>
        <button style={styles.navButton} onClick={() => setMode("edit")}>
          Campaign Settings
        </button>
        <div style={styles.scenarioBox}>
        <h2>Scenario Overview</h2>

        <p>{scenarioSentence(scenario)}</p>

        {scenario.notes && (
          <p><strong>Notes:</strong> {scenario.notes}</p>
        )}
      </div>
      
      </div>

      {/* CENTER — Queue + AI Response + Player Action + Chat Log */}
<div style={styles.centerColumn}>

  <div style={styles.centerBox}>
    <h2 style={styles.centerHeading}>Player Queue</h2>

    {queue.length === 0 ? (
      <p style={styles.centerText}>
        No players are currently waiting.
      </p>
    ) : (
      <div>
        {queue.map((member, index) => (
          <div
            key={member.clientId}
            style={{
              ...styles.queueRow,
              ...(index === 0 ? styles.activeQueueRow : {}),
            }}
          >
            <div>
              <div style={styles.queueName}>
                {index + 1}. {member.characterName}
              </div>

          

              {member.helperCharacterName && (
                <div style={styles.helperName}>
                  {member.helperCharacterName} wants to help!
                </div>
              )}
            </div>

            {index === 0 && (
              <div style={styles.nextLabel}>
                CURRENT TURN
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>

  <div style={styles.centerBox}>
    <h2 style={styles.centerHeading}>Live Chat Log</h2>

    <div ref={chatLogRef} style={styles.chatLog} onScroll={handleChatScroll}>
      {messages.length === 0 && (
        <div style={styles.chatEmpty}>No messages yet.</div>
      )}

      {messages.map((m, i) => (
        <div key={i} style={styles.chatLine}>
          <strong>{m.from.startsWith("client")
            ? characters.find((c) => c.clientId === Number(m.from.slice(6)))?.name ?? m.from
            : "GM"}:</strong>{" "}
          {m.text}
        </div>
      ))}
    </div>
  </div>

</div>
      

      {/* RIGHT SIDE — Persona-style party status */}
      <div style = { styles.rightColumn }>
        {characters.map((c, i) => (
          <div key={i} style={styles.portraitCard}>
            {c.name}
            <div style={styles.portraitSub}>{c.style} {c.class}</div>
          </div>
        ))}
      </div>

      {/* BOTTOM — ship hull integrity */}
      <div style={styles.hullRow}>
        {/* Hull integrity meter temporarily hidden.
        <div style={styles.hullLabel}>
          <span style={styles.hullTitle}>HULL INTEGRITY</span>
          <span style={styles.hullValue}>
            {hullIntegrity} / {MAX_HULL_INTEGRITY}
            {hullIntegrity > MAX_HULL_INTEGRITY
              ? ` (+${hullIntegrity - MAX_HULL_INTEGRITY})`
              : ""}
          </span>
        </div>

        <div style={styles.hullTrack}>
          {Array.from({ length: MAX_HULL_INTEGRITY }).map((_, i) => (
            <div
              key={i}
              style={{
                ...styles.hullPoint,
                ...(i < Math.min(hullIntegrity, MAX_HULL_INTEGRITY)
                  ? {
                      ...styles.hullPointFilled,
                      backgroundColor: getHullColor(hullIntegrity),
                      borderColor: getHullColor(hullIntegrity),
                    }
                  : {}),
              }}
            />
          ))}

          <div
            style={{
              ...styles.hullPointer,
              left: `${(
                (Math.min(Math.max(hullIntegrity, 1), MAX_HULL_INTEGRITY) - 0.5) /
                MAX_HULL_INTEGRITY
              ) * 100}%`,
            }}
            aria-label={`Hull integrity pointer at ${hullIntegrity}`}
          />
        </div>
        */}
        {/* JOIN CODE — bottom-left */}
        {host && (
        <div style={styles.joinCodeBox}>
          <div style={styles.joinCodeLabel}>JOIN CODE</div>
          <div style={styles.joinCodeValue}>{host.code}</div>
        </div>
        )}
        {/* Hull integrity overflow message temporarily hidden.
        {hullIntegrity > MAX_HULL_INTEGRITY && (
          <div style={styles.hullOverflow}>
            Hull integrity is above the visible hit points.
          </div>
        )}
        */}
      </div>
      

    </div>
  );
}

const MAX_HULL_INTEGRITY = 6;

const MATURITY_OPTIONS = ["Family-Friendly", "Teen", "Mature"];
const DIFFICULTY_OPTIONS = ["Easy", "Normal", "Hard", "Deadly"];
const GAME_LENGTH_OPTIONS = ["One-Shot", "Short Campaign", "Long Campaign", "Endless"];

function getHullColor(health: number) {
  // 0 health = red, 6+ health = green.
  // Hue moves through yellow as the hull recovers.
  const clamped = Math.min(Math.max(health, 0), MAX_HULL_INTEGRITY);
  const hue = (clamped / MAX_HULL_INTEGRITY) * 120;
  return `hsl(${hue}, 70%, 45%)`;
}

const styles: Record<string, React.CSSProperties> = {
  createPage: {
    padding: "24px",
    backgroundColor: "#000",
    color: "#FFF",
    minHeight: "100vh",
    boxSizing: "border-box",
  },
  settingGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginBottom: "16px",
  },
  settingCard: {
    background: "#111",
    border: "2px solid #4CC9A3",
    borderRadius: "10px",
    padding: "20px",
  },
  settingLabel: {
    display: "block",
    fontSize: "18px",
    fontWeight: 700,
    color: "#4CC9A3",
    marginBottom: "10px",
  },
  settingSelect: {
    width: "100%",
    padding: "10px",
    background: "#000",
    color: "#fff",
    border: "2px solid #4CC9A3",
    borderRadius: "6px",
  },
  createHeading: {
    fontSize: "28px",
    marginBottom: "20px",
    color: "#4CC9A3",
  },
  label: {
    display: "block",
    marginBottom: "16px",
    fontSize: "16px",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginTop: "6px",
    borderRadius: "6px",
    border: "2px solid #4CC9A3",
    backgroundColor: "#000",
    color: "#FFF",
    fontSize: "16px",
  },
  createButton: {
    marginTop: "20px",
    backgroundColor: "#4CC9A3",
    color: "#000",
    padding: "12px 20px",
    borderRadius: "8px",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    fontWeight: 700,
  },
  navButton: {
    backgroundColor: "transparent",
    color: "#4CC9A3",
    border: "2px solid #4CC9A3",
    borderRadius: "6px",
    padding: "6px 10px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 600,
    alignSelf: "flex-start",
  },
  page: {
    display: "grid",
    position: "relative",
    gridTemplateColumns: "1fr 2fr 1fr",
    gridTemplateRows: "auto 80px",
    height: "100vh",
    backgroundColor: "#000000",
    fontFamily: "Arial, sans-serif",
    color: "#E0E0E0",
  },
  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    padding: "20px",
  },
  portraitCard: {
    backgroundColor: "#1A1A1A",
    color: "#FFFFFF",
    height: "130px",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    transform: "skew(-10deg)",
    fontSize: "20px",
    fontWeight: 700,
    border: "3px solid #4CC9A3",
    boxShadow: "0 0 12px rgba(76, 201, 255, 0.4)",
  },
  portraitSub: {
    fontSize: "14px",
    fontWeight: 400,
    color: "#CCCCCC",
    marginTop: "6px",
  },

  centerColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    padding: "20px",
  },
  centerBox: {
    backgroundColor: "#1A1A1A",
    borderRadius: "12px",
    padding: "20px",
    border: "3px solid #4CC9A3",
    boxShadow: "0 0 12px rgba(76, 201, 255, 0.4)",
    height: "100%",
  },
  centerHeading: {
    fontSize: "24px",
    fontWeight: 700,
    marginBottom: "10px",
    color: "#4CC9A3",
  },
  centerText: {
    fontSize: "16px",
    lineHeight: 1.4,
    color: "#CCCCCC",
  },
  helperName: {
  fontSize: "13px",
  color: "#4CC9A3",
  marginTop: "4px",
  fontWeight: 600,
},

  chatLog: {
    height: "45vh",
    overflowY: "auto",
    backgroundColor: "#0F0F0F",
    padding: "10px",
    borderRadius: "8px",
    border: "2px solid #4CC9A3",
  },
  chatLine: {
    marginBottom: "8px",
    fontSize: "17px",
    color: "#E0E0E0",
  },
  chatEmpty: {
    fontStyle: "italic",
    color: "#777",
  },

  rightColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    padding: "20px",
  },

  hullRow: {
    gridColumn: "1 / span 3",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "8px 20px 12px",
    backgroundColor: "#000000",
    gap: "6px",
  },
  hullLabel: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    maxWidth: "440px",
    color: "#FFFFFF",
  },
  hullTitle: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.5px",
  },
  hullValue: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#FFFFFF",
  },
  hullTrack: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "repeat(6, 1fr)",
    gap: "7px",
    alignItems: "center",
    width: "100%",
    maxWidth: "440px",
    height: "32px",
    paddingTop: "10px",
    boxSizing: "border-box",
  },
  hullPoint: {
    height: "12px",
    borderRadius: "999px",
    backgroundColor: "#202020",
    border: "1px solid #555555",
    boxSizing: "border-box",
    transition: "background-color 0.2s, border-color 0.2s",
  },
  hullPointFilled: {
    backgroundColor: "#2F4F3A",
  },
  hullPointer: {
    position: "absolute",
    top: "-1px",
    width: 0,
    height: 0,
    borderLeft: "6px solid transparent",
    borderRight: "6px solid transparent",
    borderBottom: "9px solid #FFFFFF",
    transform: "translateX(-6px)",
    transition: "left 0.2s ease",
    filter: "drop-shadow(0 0 3px rgba(255, 255, 255, 0.5))",
  },
  hullOverflow: {
    width: "100%",
    maxWidth: "440px",
    fontSize: "11px",
    color: "#888888",
    textAlign: "right",
  },
  queueRow: {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#1A1A1A",
  color: "#FFFFFF",
  padding: "12px 16px",
  borderRadius: "6px",
  border: "1px solid #DDD",
  marginBottom: "8px",
},

activeQueueRow: {
  border: "2px solid #B4473A",
},

queueName: {
  fontSize: "17px",
  fontWeight: 700,
},

queuePlayer: {
  fontSize: "13px",
  color: "#555555",
  marginTop: "4px",
  
},

nextLabel: {
  backgroundColor: "#B4473A",
  color: "#FFFFFF",
  padding: "5px 8px",
  borderRadius: "4px",
  fontSize: "11px",
  fontWeight: 700,
},
joinCodeBox: {
  position: "absolute",
  bottom: "20px",
  left: "20px",
  backgroundColor: "#111",
  border: "3px solid #4CC9A3",
  borderRadius: "10px",
  padding: "12px 18px",
  boxShadow: "0 0 12px rgba(76, 201, 255, 0.4)",
  zIndex: 9999,
},

joinCodeLabel: {
  fontSize: "12px",
  color: "#4CC9A3",
  fontWeight: 700,
  letterSpacing: "1px",
  marginBottom: "4px",
},

joinCodeValue: {
  fontSize: "22px",
  fontWeight: 700,
  color: "#FFFFFF",
},
scenarioBox: {
  background: "#111",
  border: "2px solid #4CC9A3",
  borderRadius: "12px",
  padding: "20px",
  marginBottom: "20px",
  color: "#4CC9A3",
},
};
