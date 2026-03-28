import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, Dumbbell, Apple, Moon, Bot, WifiOff, Sparkles } from "lucide-react";
import useAuthStore from "../store/authStore";

const AGENT_CONFIG = {
  workout: {
    label: "Coach Arjun",
    shortLabel: "Workout",
    border: "border-l-workout",
    badge: "bg-workout/20 text-workout",
    icon: Dumbbell,
    avatar: "from-blue-500 to-blue-700",
    thinkingLabel: "Coach Arjun is thinking",
  },
  nutrition: {
    label: "Nutritionist Meera",
    shortLabel: "Nutrition",
    border: "border-l-nutrition",
    badge: "bg-nutrition/20 text-nutrition",
    icon: Apple,
    avatar: "from-emerald-500 to-emerald-700",
    thinkingLabel: "Meera is looking into this",
  },
  recovery: {
    label: "Coach Priya",
    shortLabel: "Recovery",
    border: "border-l-recovery",
    badge: "bg-recovery/20 text-recovery",
    icon: Moon,
    avatar: "from-purple-500 to-purple-700",
    thinkingLabel: "Priya is checking your recovery",
  },
  supervisor: {
    label: "Evolve",
    shortLabel: "Evolve",
    border: "border-l-amber-500",
    badge: "bg-amber-500/15 text-amber-400",
    icon: Sparkles,
    avatar: "from-amber-500 to-amber-700",
    thinkingLabel: "Thinking...",
  },
};

const SUGGESTIONS = [
  { text: "Build me a chest & triceps workout", icon: Dumbbell, color: "text-blue-400 border-blue-500/20 bg-blue-500/5" },
  { text: "What should I eat post-workout?", icon: Apple, color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" },
  { text: "I slept 5 hours, should I rest today?", icon: Moon, color: "text-purple-400 border-purple-500/20 bg-purple-500/5" },
  { text: "Track paneer tikka nutrition", icon: Apple, color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" },
  { text: "How do I reduce belly fat?", icon: Sparkles, color: "text-amber-400 border-amber-500/20 bg-amber-500/5" },
  { text: "Give me a home workout with no equipment", icon: Dumbbell, color: "text-blue-400 border-blue-500/20 bg-blue-500/5" },
];

const FOLLOW_UPS = {
  workout: [
    "Make it harder",
    "Add a warm-up",
    "How long should I rest between sets?",
  ],
  nutrition: [
    "What's a good veg alternative?",
    "How much protein do I need daily?",
    "Suggest a pre-workout meal",
  ],
  recovery: [
    "What stretches should I do?",
    "How can I improve my sleep?",
    "Should I take a rest day?",
  ],
};

function TypingIndicator({ agentLabel }) {
  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <span className="text-xs text-gray-500">{agentLabel}</span>
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gray-400"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function getProactiveGreeting(displayName) {
  const h = new Date().getHours();
  const name = displayName || "there";
  if (h < 12) {
    return `Good morning, ${name}! Ready to plan today's meals? Or want me to set up your workout?`;
  }
  if (h < 17) {
    return `Hey ${name} — have you logged lunch yet? I can also help with your afternoon workout if you're heading to the gym.`;
  }
  return `Evening, ${name}. How was your day? I can help you log dinner or check if you should rest tomorrow.`;
}

export default function Chat() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [wsError, setWsError] = useState(false);
  const [lastAgent, setLastAgent] = useState(null);
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const displayName = user?.name || user?.email?.split("@")[0] || null;

  const proactiveGreeting = useMemo(() => getProactiveGreeting(displayName), [displayName]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming, scrollToBottom]);

  // WebSocket connection
  useEffect(() => {
    if (!token) return;

    let ws;
    try {
      ws = new WebSocket(
        `ws://localhost:8000/api/ws/chat?token=${token}`
      );
    } catch {
      setWsError(true);
      return;
    }

    ws.onopen = () => {
      setWsError(false);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const { agent, content, done } = data;

        if (agent) setLastAgent(agent);

        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (
            last &&
            last.role === "agent" &&
            last.agent === agent &&
            !last.done
          ) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...last,
              content: last.content + content,
              done,
            };
            return updated;
          }
          return [
            ...prev,
            { role: "agent", agent, content, done },
          ];
        });

        if (done) {
          setIsStreaming(false);
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    ws.onerror = () => {
      setWsError(true);
    };

    ws.onclose = () => {
      if (ws.readyState !== WebSocket.OPEN) {
        setWsError(true);
      }
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [token]);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN)
        return;

      setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
      wsRef.current.send(JSON.stringify({ message: trimmed }));
      setInput("");
      setIsStreaming(true);
      inputRef.current?.focus();
    },
    []
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  // Get follow-up chips based on last agent
  const followUpChips = lastAgent && FOLLOW_UPS[lastAgent] ? FOLLOW_UPS[lastAgent] : null;
  const showFollowUps = followUpChips && !isStreaming && messages.length > 0 &&
    messages[messages.length - 1]?.role === "agent" && messages[messages.length - 1]?.done;

  // Error fallback
  if (wsError && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-8 text-center max-w-md"
        >
          <WifiOff className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h2 className="text-white text-lg font-semibold mb-2">
            Can't reach your coaches
          </h2>
          <p className="text-gray-400 text-sm">
            Make sure the server is running — your team will be right back.
          </p>
        </motion.div>
      </div>
    );
  }

  // Determine which agent is currently streaming
  const streamingAgent = isStreaming
    ? (messages.length > 0 && messages[messages.length - 1]?.role === "agent" && !messages[messages.length - 1]?.done
        ? messages[messages.length - 1].agent
        : lastAgent || "supervisor")
    : null;
  const streamingConfig = streamingAgent ? (AGENT_CONFIG[streamingAgent] || AGENT_CONFIG.supervisor) : null;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {/* Welcome state */}
        {messages.length === 0 && !isStreaming && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative flex flex-col items-center justify-center h-full gap-5"
          >
            {/* DNA helix ambient */}
            <div className="absolute left-0 top-0 bottom-0 w-10 pointer-events-none overflow-hidden hidden sm:block">
              <motion.svg
                className="w-10"
                viewBox="0 0 40 300"
                fill="none"
                animate={{ y: [0, -150] }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                {/* Double helix strands */}
                <path
                  d="M5,0 Q35,25 35,50 Q35,75 5,100 Q-25,125 35,150 Q35,175 5,200 Q-25,225 35,250 Q35,275 5,300"
                  stroke="rgba(232,134,12,0.12)"
                  strokeWidth="1.2"
                />
                <path
                  d="M35,0 Q5,25 5,50 Q5,75 35,100 Q65,125 5,150 Q5,175 35,200 Q65,225 5,250 Q5,275 35,300"
                  stroke="rgba(232,134,12,0.12)"
                  strokeWidth="1.2"
                />
                {/* Connecting rungs */}
                {[25, 75, 125, 175, 225, 275].map((cy) => (
                  <line key={cy} x1="8" y1={cy} x2="32" y2={cy} stroke="rgba(232,134,12,0.08)" strokeWidth="0.8" />
                ))}
              </motion.svg>
            </div>
            {/* Proactive greeting card */}
            <div className="w-full max-w-sm">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl p-5 border-l-[3px] border-l-amber-500"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-xs font-medium text-amber-400">Evolve</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{proactiveGreeting}</p>
              </motion.div>
            </div>

            {/* Coach badges */}
            <div className="flex gap-2 justify-center">
              {["workout", "nutrition", "recovery"].map((key) => {
                const cfg = AGENT_CONFIG[key];
                const Icon = cfg.icon;
                return (
                  <div key={key} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass text-xs">
                    <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${cfg.avatar} flex items-center justify-center`}>
                      <Icon className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-gray-400">{cfg.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Suggestion chips */}
            <div className="w-full max-w-sm space-y-2">
              <p className="text-xs text-gray-600 text-center uppercase tracking-wider font-medium">Or try asking</p>
              <div className="grid grid-cols-1 gap-2">
                {SUGGESTIONS.map(({ text, icon: SIcon, color }) => (
                  <motion.button
                    key={text}
                    onClick={() => sendMessage(text)}
                    whileTap={{ scale: 0.97 }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 hover:bg-dark-600/50 ${color}`}
                  >
                    <SIcon className="w-4 h-4 shrink-0" />
                    <span className="text-sm text-gray-300">{text}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Message list */}
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            if (msg.role === "user") {
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex justify-end"
                >
                  <div className="max-w-[80%] bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-br-md text-sm leading-relaxed">
                    {msg.content}
                  </div>
                </motion.div>
              );
            }

            // Agent message
            const config = AGENT_CONFIG[msg.agent] || AGENT_CONFIG.supervisor;
            const Icon = config.icon;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex justify-start gap-2"
              >
                {/* Agent avatar */}
                <div className={`shrink-0 w-8 h-8 rounded-full bg-gradient-to-br ${config.avatar} flex items-center justify-center mt-1 shadow-lg`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>

                <div
                  className={`max-w-[82%] glass rounded-2xl rounded-bl-md px-4 py-3 border-l-[3px] ${config.border}`}
                >
                  {/* Agent badge */}
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${config.badge}`}
                    >
                      {config.label}
                    </span>
                  </div>
                  {/* Content */}
                  <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing indicator */}
        {isStreaming &&
          (messages.length === 0 ||
            messages[messages.length - 1]?.role !== "agent" ||
            messages[messages.length - 1]?.done) &&
          streamingConfig && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start gap-2"
            >
              <div className={`shrink-0 w-8 h-8 rounded-full bg-gradient-to-br ${streamingConfig.avatar} flex items-center justify-center mt-1`}>
                <streamingConfig.icon className="w-4 h-4 text-white" />
              </div>
              <div className="glass rounded-2xl rounded-bl-md px-2 py-1">
                <TypingIndicator agentLabel={streamingConfig.thinkingLabel} />
              </div>
            </motion.div>
          )}

        {/* Follow-up suggestion chips */}
        {showFollowUps && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-2 pl-10"
          >
            {followUpChips.map((chip) => (
              <motion.button
                key={chip}
                whileTap={{ scale: 0.95 }}
                onClick={() => sendMessage(chip)}
                className="px-3 py-1.5 rounded-full glass text-xs text-gray-400 hover:text-white hover:bg-dark-600 transition-all duration-200"
              >
                {chip}
              </motion.button>
            ))}
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="shrink-0 px-4 pb-4 pt-2">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask your coaches anything..."
            disabled={isStreaming}
            className="flex-1 bg-dark-700 text-white placeholder-gray-500 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 border border-dark-500 transition-all disabled:opacity-50"
          />
          <motion.button
            type="submit"
            disabled={!input.trim() || isStreaming}
            whileTap={{ scale: 0.9 }}
            className="shrink-0 w-11 h-11 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 flex items-center justify-center text-white hover:from-amber-500 hover:to-amber-600 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4.5 h-4.5" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
