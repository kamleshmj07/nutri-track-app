import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, ReferenceLine, ResponsiveContainer, Cell, Tooltip } from "recharts";

const COLORS = {
  primary: "#1B7A4A",
  primaryLight: "#2D9D5D",
  primarySubtle: "#E8F5E9",
  surface: "#FAFDF7",
  surfaceCard: "#FFFFFF",
  textPrimary: "#1A2E1A",
  textSecondary: "#6B7B6B",
  border: "#E2E8E2",
  protein: "#3B82F6",
  carbs: "#F97316",
  fat: "#EF4444",
  amber: "#F59E0B",
};

// Simulated data
const todayData = {
  calories: { consumed: 1420, target: 2100 },
  protein: { consumed: 58, target: 84 },
  carbs: { consumed: 180, target: 263 },
  fat: { consumed: 42, target: 70 },
  streak: 5,
};

const meals = [
  {
    type: "Breakfast", icon: "☀️", time: "8:30 AM", calories: 340,
    items: [
      { name: "Roti", qty: "×2", cal: 160, emoji: "🫓" },
      { name: "Toor Dal", qty: "1 bowl", cal: 180, emoji: "🍲" },
    ],
  },
  {
    type: "Lunch", icon: "🌤️", time: "1:15 PM", calories: 680,
    items: [
      { name: "Rice", qty: "1 plate", cal: 260, emoji: "🍚" },
      { name: "Dal Fry", qty: "1 bowl", cal: 180, emoji: "🍲" },
      { name: "Aloo Gobi", qty: "1 katori", cal: 160, emoji: "🥘" },
      { name: "Curd", qty: "1 bowl", cal: 80, emoji: "🥛" },
    ],
  },
  {
    type: "Snack", icon: "🍪", time: "4:45 PM", calories: 400,
    items: [
      { name: "Chai", qty: "1 cup", cal: 120, emoji: "☕" },
      { name: "Samosa", qty: "×2", cal: 280, emoji: "🥟" },
    ],
  },
  { type: "Dinner", icon: "🌙", time: null, calories: 0, items: [] },
];

const weekData = [
  { day: "Mon", cal: 1850 }, { day: "Tue", cal: 2200 },
  { day: "Wed", cal: 1950 }, { day: "Thu", cal: 2400 },
  { day: "Fri", cal: 1600 }, { day: "Sat", cal: 2100 },
  { day: "Sun", cal: 1420 },
];

// Circular progress ring
function CalorieRing({ consumed, target }) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const pct = Math.min((consumed / target) * 100, 100);
  const radius = 72;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPct / 100) * circumference;
  const ringColor = pct > 100 ? COLORS.fat : pct > 90 ? COLORS.amber : COLORS.primary;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPct(pct), 100);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 0" }}>
      <svg width={180} height={180} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={90} cy={90} r={radius} fill="none" stroke={COLORS.border} strokeWidth={stroke} />
        <circle
          cx={90} cy={90} r={radius} fill="none"
          stroke={ringColor} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.2s ease-out, stroke 0.3s" }}
        />
      </svg>
      <div style={{
        position: "absolute", marginTop: 40,
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 32, fontWeight: 700,
          color: COLORS.textPrimary, letterSpacing: "-1px",
        }}>
          {consumed.toLocaleString()}
        </span>
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14,
          color: COLORS.textSecondary,
        }}>
          / {target.toLocaleString()} cal
        </span>
      </div>
      <p style={{
        fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13,
        color: ringColor, fontWeight: 600, marginTop: 6,
      }}>
        {target - consumed > 0 ? `${target - consumed} cal remaining` : "Over target!"}
      </p>
    </div>
  );
}

// Macro pill
function MacroPill({ label, consumed, target, color, icon }) {
  const pct = Math.min((consumed / target) * 100, 100);
  return (
    <div style={{
      flex: 1, background: COLORS.surfaceCard, borderRadius: 12,
      padding: "14px 12px", border: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column", gap: 6,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{
          width: 8, height: 8, borderRadius: "50%", background: color,
        }} />
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 11,
          color: COLORS.textSecondary, fontWeight: 500, textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 20,
          fontWeight: 700, color: COLORS.textPrimary,
        }}>{consumed}g</span>
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12,
          color: COLORS.textSecondary,
        }}>/{target}g</span>
      </div>
      <div style={{
        height: 4, background: `${color}20`, borderRadius: 2, overflow: "hidden",
      }}>
        <div style={{
          height: "100%", width: `${pct}%`, background: color, borderRadius: 2,
          transition: "width 1s ease-out",
        }} />
      </div>
    </div>
  );
}

// Meal card
function MealCard({ meal, onLog }) {
  const [expanded, setExpanded] = useState(false);
  const isLogged = meal.items.length > 0;

  return (
    <div
      onClick={() => isLogged && setExpanded(!expanded)}
      style={{
        background: COLORS.surfaceCard, borderRadius: 12,
        border: `1px solid ${COLORS.border}`,
        padding: "14px 16px", cursor: isLogged ? "pointer" : "default",
        transition: "box-shadow 0.2s",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{meal.icon}</span>
          <div>
            <span style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: 14,
              fontWeight: 600, color: COLORS.textPrimary,
            }}>{meal.type}</span>
            {meal.time && (
              <span style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12,
                color: COLORS.textSecondary, marginLeft: 8,
              }}>{meal.time}</span>
            )}
          </div>
        </div>
        {isLogged ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 15,
              fontWeight: 600, color: COLORS.textPrimary,
            }}>{meal.calories}</span>
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12,
              color: COLORS.textSecondary,
            }}>cal</span>
            <span style={{
              fontSize: 12, color: COLORS.textSecondary,
              transform: expanded ? "rotate(180deg)" : "rotate(0)",
              transition: "transform 0.2s", marginLeft: 4,
            }}>▼</span>
          </div>
        ) : (
          <button
            onClick={onLog}
            style={{
              background: COLORS.primarySubtle, color: COLORS.primary,
              border: "none", borderRadius: 8, padding: "6px 14px",
              fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13,
              fontWeight: 600, cursor: "pointer",
            }}
          >
            Log now →
          </button>
        )}
      </div>

      {expanded && isLogged && (
        <div style={{
          marginTop: 12, paddingTop: 12,
          borderTop: `1px solid ${COLORS.border}`,
        }}>
          {meal.items.map((item, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between",
              alignItems: "center", padding: "6px 0",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{item.emoji}</span>
                <span style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13,
                  color: COLORS.textPrimary,
                }}>{item.name}</span>
                <span style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12,
                  color: COLORS.textSecondary,
                }}>{item.qty}</span>
              </div>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 13,
                color: COLORS.textSecondary,
              }}>{item.cal} cal</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Weekly chart
function WeeklyTrend({ data, target }) {
  const getBarColor = (cal) => {
    const diff = Math.abs(cal - target) / target;
    if (diff <= 0.1) return COLORS.primary;
    if (diff <= 0.25) return COLORS.amber;
    return COLORS.fat;
  };

  return (
    <div style={{
      background: COLORS.surfaceCard, borderRadius: 12,
      border: `1px solid ${COLORS.border}`, padding: "16px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: 15,
          fontWeight: 600, color: COLORS.textPrimary,
        }}>7-Day Trend</span>
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12,
          color: COLORS.textSecondary, background: COLORS.primarySubtle,
          padding: "3px 10px", borderRadius: 20,
        }}>This week</span>
      </div>
      <ResponsiveContainer width="100%" height={130}>
        <BarChart data={data} barCategoryGap="25%">
          <XAxis
            dataKey="day" axisLine={false} tickLine={false}
            tick={{ fontSize: 11, fill: COLORS.textSecondary, fontFamily: "'Plus Jakarta Sans'" }}
          />
          <YAxis hide domain={[0, 3000]} />
          <ReferenceLine
            y={target} stroke={COLORS.textSecondary}
            strokeDasharray="4 4" strokeWidth={1}
            label={{
              value: `${target}`, position: "right",
              style: { fontSize: 10, fill: COLORS.textSecondary, fontFamily: "'JetBrains Mono'" },
            }}
          />
          <Tooltip
            contentStyle={{
              background: COLORS.surfaceCard, border: `1px solid ${COLORS.border}`,
              borderRadius: 8, fontFamily: "'Plus Jakarta Sans'", fontSize: 12,
            }}
            formatter={(value) => [`${value} cal`, "Calories"]}
          />
          <Bar dataKey="cal" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={getBarColor(entry.cal)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Bottom nav
function BottomNav({ active, onNav }) {
  const tabs = [
    { id: "dashboard", label: "Home", icon: "🏠" },
    { id: "log", label: "Log Meal", icon: "➕", isCenter: true },
    { id: "history", label: "History", icon: "📊" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      background: COLORS.surfaceCard, borderTop: `1px solid ${COLORS.border}`,
      display: "flex", justifyContent: "space-around", alignItems: "center",
      padding: "6px 0 env(safe-area-inset-bottom, 8px)", zIndex: 50,
      maxWidth: 480, margin: "0 auto",
    }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onNav(tab.id)}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            gap: 2, background: "none", border: "none", cursor: "pointer",
            padding: "4px 12px", position: "relative",
            ...(tab.isCenter ? { marginTop: -16 } : {}),
          }}
        >
          {tab.isCenter ? (
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: COLORS.primary, display: "flex",
              alignItems: "center", justifyContent: "center",
              fontSize: 22, color: "white",
              boxShadow: `0 4px 12px ${COLORS.primary}40`,
            }}>
              {tab.icon}
            </div>
          ) : (
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
          )}
          <span style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 10, fontWeight: active === tab.id ? 600 : 400,
            color: active === tab.id ? COLORS.primary : COLORS.textSecondary,
          }}>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// Voice logging simulation
function LogMealView({ onBack }) {
  const [state, setState] = useState("idle"); // idle, recording, loading, review
  const [input, setInput] = useState("");
  const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];
  const [selectedMeal, setSelectedMeal] = useState(() => {
    const h = new Date().getHours();
    if (h < 11) return "Breakfast";
    if (h < 15) return "Lunch";
    if (h < 18) return "Snack";
    return "Dinner";
  });

  const simulateRecord = () => {
    setState("recording");
    setInput("");
    const words = "2 roti aur dal with aloo gobi".split(" ");
    let i = 0;
    const interval = setInterval(() => {
      if (i < words.length) {
        setInput((prev) => (prev ? prev + " " : "") + words[i]);
        i++;
      } else {
        clearInterval(interval);
        setState("idle");
      }
    }, 300);
  };

  const simulateParse = () => {
    setState("loading");
    setTimeout(() => setState("review"), 1500);
  };

  const parsedItems = [
    { name: "Roti", qty: "×2", grams: "80g", cal: 160, p: 5, c: 28, f: 3, estimated: false, emoji: "🫓" },
    { name: "Toor Dal", qty: "1 bowl", grams: "~200g", cal: 180, p: 9, c: 24, f: 5, estimated: true, emoji: "🍲" },
    { name: "Aloo Gobi", qty: "1 katori", grams: "~150g", cal: 160, p: 3, c: 18, f: 8, estimated: true, emoji: "🥘" },
  ];

  return (
    <div style={{ padding: "0 16px 100px" }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "16px 0", borderBottom: `1px solid ${COLORS.border}`,
      }}>
        <button onClick={onBack} style={{
          background: "none", border: "none", fontSize: 20, cursor: "pointer", color: COLORS.textPrimary,
        }}>←</button>
        <span style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: 18,
          fontWeight: 600, color: COLORS.textPrimary,
        }}>Log Meal</span>
      </div>

      {state !== "review" && (
        <>
          <div style={{ display: "flex", gap: 8, padding: "16px 0", flexWrap: "wrap" }}>
            {mealTypes.map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMeal(m)}
                style={{
                  padding: "8px 16px", borderRadius: 20,
                  border: selectedMeal === m ? "none" : `1px solid ${COLORS.border}`,
                  background: selectedMeal === m ? COLORS.primary : "transparent",
                  color: selectedMeal === m ? "white" : COLORS.textSecondary,
                  fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13,
                  fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
                }}
              >{m}</button>
            ))}
          </div>

          <div style={{
            background: COLORS.surfaceCard, borderRadius: 12,
            border: `1px solid ${COLORS.border}`, padding: "12px 14px",
            marginBottom: 24,
          }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Type or speak your meal... e.g., "2 roti, dal, aloo gobi"'
              style={{
                width: "100%", border: "none", outline: "none", resize: "none",
                fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 15,
                color: COLORS.textPrimary, background: "transparent",
                minHeight: 60, lineHeight: 1.5,
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <button
              onClick={simulateRecord}
              style={{
                width: 66, height: 66, borderRadius: "50%",
                background: state === "recording" ? COLORS.fat : COLORS.primary,
                border: "none", cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center",
                fontSize: 28, color: "white",
                boxShadow: state === "recording"
                  ? `0 0 0 8px ${COLORS.fat}30`
                  : `0 4px 16px ${COLORS.primary}30`,
                transition: "all 0.3s",
                animation: state === "recording" ? "pulse 1.5s infinite" : "none",
              }}
            >
              {state === "recording" ? "⏹" : "🎤"}
            </button>
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13,
              color: state === "recording" ? COLORS.fat : COLORS.textSecondary,
              fontWeight: 500,
            }}>
              {state === "recording" ? "Listening..." : "Tap to speak"}
            </span>
          </div>

          {input && state === "idle" && (
            <button
              onClick={simulateParse}
              style={{
                width: "100%", padding: "14px", borderRadius: 12,
                background: COLORS.primary, color: "white", border: "none",
                fontFamily: "'DM Sans', sans-serif", fontSize: 16,
                fontWeight: 600, cursor: "pointer", marginTop: 24,
                boxShadow: `0 4px 12px ${COLORS.primary}30`,
              }}
            >Log It →</button>
          )}

          {state === "loading" && (
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{
                  background: COLORS.border, borderRadius: 12, height: 68,
                  animation: "shimmer 1.5s infinite",
                  opacity: 0.5,
                }} />
              ))}
              <p style={{
                textAlign: "center", fontFamily: "'Plus Jakarta Sans'",
                fontSize: 14, color: COLORS.textSecondary,
              }}>Understanding your meal...</p>
            </div>
          )}
        </>
      )}

      {state === "review" && (
        <div style={{ paddingTop: 16 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginBottom: 16,
          }}>
            <span style={{ fontSize: 20 }}>
              {selectedMeal === "Breakfast" ? "☀️" : selectedMeal === "Lunch" ? "🌤️" : selectedMeal === "Dinner" ? "🌙" : "🍪"}
            </span>
            <span style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: 17,
              fontWeight: 600, color: COLORS.textPrimary,
            }}>{selectedMeal}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {parsedItems.map((item, i) => (
              <div key={i} style={{
                background: COLORS.surfaceCard, borderRadius: 12,
                border: `1px solid ${COLORS.border}`, padding: "14px 16px",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 22 }}>{item.emoji}</span>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{
                          fontFamily: "'DM Sans', sans-serif", fontSize: 15,
                          fontWeight: 600, color: COLORS.textPrimary,
                        }}>{item.name}</span>
                        <span style={{
                          fontFamily: "'Plus Jakarta Sans'", fontSize: 13,
                          color: COLORS.textSecondary,
                        }}>{item.qty}</span>
                      </div>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace", fontSize: 12,
                        color: COLORS.textSecondary,
                      }}>{item.grams}</span>
                      {item.estimated && (
                        <span style={{
                          fontFamily: "'Plus Jakarta Sans'", fontSize: 11,
                          color: COLORS.amber, marginLeft: 8, fontWeight: 500,
                        }}>⚡ estimated</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 16,
                      fontWeight: 700, color: COLORS.textPrimary,
                    }}>{item.cal}</span>
                    <span style={{
                      fontFamily: "'Plus Jakarta Sans'", fontSize: 12,
                      color: COLORS.textSecondary, marginLeft: 2,
                    }}>cal</span>
                  </div>
                </div>
                <div style={{
                  display: "flex", gap: 12, marginTop: 8,
                  paddingTop: 8, borderTop: `1px solid ${COLORS.border}`,
                }}>
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: COLORS.protein }}>P:{item.p}g</span>
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: COLORS.carbs }}>C:{item.c}g</span>
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: COLORS.fat }}>F:{item.f}g</span>
                  <span style={{
                    marginLeft: "auto", fontFamily: "'Plus Jakarta Sans'",
                    fontSize: 12, color: COLORS.primary, cursor: "pointer", fontWeight: 500,
                  }}>✏️ Edit</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            background: COLORS.primarySubtle, borderRadius: 12,
            padding: "16px", marginTop: 16,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: 14,
              fontWeight: 600, color: COLORS.textPrimary,
            }}>Total</span>
            <div style={{ textAlign: "right" }}>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 22,
                fontWeight: 700, color: COLORS.primary,
              }}>500</span>
              <span style={{
                fontFamily: "'Plus Jakarta Sans'", fontSize: 14,
                color: COLORS.textSecondary, marginLeft: 4,
              }}>cal</span>
              <div style={{
                fontFamily: "'JetBrains Mono'", fontSize: 12,
                color: COLORS.textSecondary, marginTop: 2,
              }}>
                <span style={{ color: COLORS.protein }}>P:17g</span>{" · "}
                <span style={{ color: COLORS.carbs }}>C:70g</span>{" · "}
                <span style={{ color: COLORS.fat }}>F:16g</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button
              onClick={onBack}
              style={{
                flex: 1, padding: "14px", borderRadius: 12,
                background: COLORS.primary, color: "white", border: "none",
                fontFamily: "'DM Sans', sans-serif", fontSize: 15,
                fontWeight: 600, cursor: "pointer",
                boxShadow: `0 4px 12px ${COLORS.primary}30`,
              }}
            >✓ Looks Good</button>
            <button style={{
              padding: "14px 18px", borderRadius: 12,
              background: "transparent", color: COLORS.primary,
              border: `1.5px solid ${COLORS.primary}`,
              fontFamily: "'DM Sans', sans-serif", fontSize: 15,
              fontWeight: 600, cursor: "pointer",
            }}>+ Add</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0px rgba(239,68,68,0.3); }
          50% { box-shadow: 0 0 0 14px rgba(239,68,68,0); }
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}

// Main app
export default function NutriTrackDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { calories, protein, carbs, fat, streak } = todayData;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (activeTab === "log") {
    return (
      <div style={{
        maxWidth: 480, margin: "0 auto", background: COLORS.surface,
        minHeight: "100vh", position: "relative",
      }}>
        <LogMealView onBack={() => setActiveTab("dashboard")} />
        <BottomNav active={activeTab} onNav={setActiveTab} />
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 480, margin: "0 auto", background: COLORS.surface,
      minHeight: "100vh", fontFamily: "'Plus Jakarta Sans', sans-serif",
      position: "relative",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        padding: "20px 20px 0", display: "flex",
        justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <p style={{
            fontFamily: "'Plus Jakarta Sans'", fontSize: 14,
            color: COLORS.textSecondary, margin: 0,
          }}>{greeting}</p>
          <h1 style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: 22,
            fontWeight: 700, color: COLORS.textPrimary, margin: "2px 0 0",
          }}>Kamlesh</h1>
        </div>
        <div style={{
          background: COLORS.surfaceCard, border: `1px solid ${COLORS.border}`,
          borderRadius: 20, padding: "6px 14px",
          display: "flex", alignItems: "center", gap: 4,
        }}>
          <span style={{ fontSize: 16 }}>🔥</span>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 15,
            fontWeight: 700, color: COLORS.amber,
          }}>{streak}</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 20px 100px" }}>
        {/* Calorie Ring */}
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <CalorieRing consumed={calories.consumed} target={calories.target} />
        </div>

        {/* Macro Pills */}
        <div style={{ display: "flex", gap: 10, margin: "8px 0 20px" }}>
          <MacroPill label="Protein" consumed={protein.consumed} target={protein.target} color={COLORS.protein} />
          <MacroPill label="Carbs" consumed={carbs.consumed} target={carbs.target} color={COLORS.carbs} />
          <MacroPill label="Fat" consumed={fat.consumed} target={fat.target} color={COLORS.fat} />
        </div>

        {/* Today's Meals */}
        <h2 style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: 16,
          fontWeight: 600, color: COLORS.textPrimary,
          margin: "20px 0 12px",
        }}>Today's Meals</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {meals.map((meal, i) => (
            <MealCard key={i} meal={meal} onLog={() => setActiveTab("log")} />
          ))}
        </div>

        {/* Weekly Trend */}
        <div style={{ marginTop: 24 }}>
          <WeeklyTrend data={weekData} target={calories.target} />
        </div>
      </div>

      <BottomNav active={activeTab} onNav={setActiveTab} />
    </div>
  );
}
