"use client";

import { useState, useRef, useEffect } from "react";
import { Brain, LayoutGrid, MessageSquare, Plus, Loader2, Bot, Send, Sparkles, X } from "lucide-react";

/** Message type for the Team Chat */
interface ChatMessage {
  id: string;
  sender: "user" | "ai" | "system";
  text: string;
  time: string;
}

/** AI response generator — simulates intelligent replies */
function getAIResponse(userMsg: string): string {
  const lower = userMsg.toLowerCase();
  if (lower.includes("task") || lower.includes("backlog")) {
    return "I can help with that! I've analyzed the backlog and recommend prioritizing the database schema setup first — it's a blocker for the Auth API. Want me to auto-assign it?";
  }
  if (lower.includes("deadline") || lower.includes("timeline")) {
    return "Based on current velocity, the team is on track to finish the sprint by Friday. The AI Processing pipeline has handled 3 tasks this week with a 95% approval rate.";
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return "Hey there! 👋 I'm SyncAI, your workspace assistant. I can help with task prioritization, sprint planning, or answer questions about the project. What do you need?";
  }
  if (lower.includes("help")) {
    return "Here's what I can do:\n• Auto-assign tasks from the backlog\n• Analyze sprint velocity\n• Suggest task priorities\n• Answer project questions\nJust ask me anything!";
  }
  if (lower.includes("status") || lower.includes("update")) {
    return "📊 Current Sprint Status:\n• Backlog: 2 tasks\n• AI Processing: 0 tasks\n• Human Review: 1 task\n• Done: 0 tasks\nThe team is making good progress!";
  }
  return "Great point! I've noted that down. Based on the current project context, I'd suggest we focus on clearing the review queue first before taking on new work. The team's throughput improves 40% when review items are resolved quickly.";
}

export default function Home() {
  const [tasks, setTasks] = useState([
    { id: "t1", title: "Setup PostgreSQL", desc: "Initialize database schema.", status: "todo" },
    { id: "t2", title: "Write Auth API", desc: "Implement JWT login.", status: "todo" },
    { id: "t3", title: "Design Landing Page", desc: "Figma wireframes.", status: "review" },
  ]);

  const [aiState, setAiState] = useState({ status: "Idle", logs: ["Ready to assist..."] });
  const [isAIBusy, setIsAIBusy] = useState(false);

  // Tab state — toggles between Task Board and Team Chat
  const [activeTab, setActiveTab] = useState<"board" | "chat">("board");

  // Add Task modal state
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  /** Creates a new task and adds it to the Backlog */
  const handleAddTask = () => {
    const title = newTitle.trim();
    if (!title) return;
    const task = {
      id: `t${Date.now()}`,
      title,
      desc: newDesc.trim() || "No description.",
      status: "todo",
    };
    setTasks(prev => [...prev, task]);
    setNewTitle("");
    setNewDesc("");
    setShowAddTask(false);
    addLog(`New task created: "${title}"`);
  };

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "sys1", sender: "system", text: "Welcome to SyncAI Team Chat", time: "now" },
    { id: "ai1", sender: "ai", text: "Hey team! 👋 I'm your AI workspace assistant. Ask me about tasks, deadlines, or say 'help' to see what I can do.", time: getTimeNow() },
  ]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function getTimeNow(): string {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const addLog = (msg: string) => {
    setAiState(prev => ({ ...prev, logs: [msg, ...prev.logs] }));
  };

  const handleAutoAssign = async () => {
    if (isAIBusy) return;

    const todoTasks = tasks.filter(t => t.status === "todo");
    if (todoTasks.length === 0) {
      addLog("No tasks in Backlog to process.");
      return;
    }

    setIsAIBusy(true);
    setAiState(prev => ({ ...prev, status: "Processing" }));

    const targetTask = todoTasks[0];
    addLog(`Agent picked up: "${targetTask.title}"`);

    // Move to AI Processing
    setTasks(prev => prev.map(t => t.id === targetTask.id ? { ...t, status: "ai" } : t));

    await new Promise(r => setTimeout(r, 2000));
    addLog(`Analyzing requirements...`);

    await new Promise(r => setTimeout(r, 2000));
    addLog(`Generating draft solution...`);

    await new Promise(r => setTimeout(r, 2000));

    // Move to Review
    setTasks(prev => prev.map(t => t.id === targetTask.id ? { ...t, status: "review" } : t));
    addLog(`Done! Moved "${targetTask.title}" to Review.`);

    setAiState(prev => ({ ...prev, status: "Idle" }));
    setIsAIBusy(false);
  };

  /** Send a chat message and get an AI response */
  const handleSendMessage = () => {
    const text = chatInput.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u${Date.now()}`,
      sender: "user",
      text,
      time: getTimeNow(),
    };
    setMessages(prev => [...prev, userMsg]);
    setChatInput("");

    // Simulate AI typing delay, then respond
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: `a${Date.now()}`,
        sender: "ai",
        text: getAIResponse(text),
        time: getTimeNow(),
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1200);
  };

  const columns = [
    { id: "todo", title: "Backlog", icon: null },
    { id: "ai", title: "AI Processing", icon: <Loader2 className="w-4 h-4 animate-spin text-secondary" /> },
    { id: "review", title: "Human Review", icon: null },
    { id: "done", title: "Done", icon: null },
  ];

  return (
    <div className="flex h-screen w-screen bg-bgMain text-white font-sans">
      {/* Sidebar */}
      <aside className="w-[280px] bg-card border-r border-[#232b42] p-8 flex flex-col">
        <div className="flex items-center gap-3 text-2xl font-extrabold mb-12">
          <div className="bg-gradient-to-br from-primary to-secondary w-10 h-10 rounded-xl flex items-center justify-center">
            <Brain className="text-white" />
          </div>
          <span>SyncAI</span>
        </div>

        <p className="text-[11px] font-bold text-gray-400 tracking-wider mb-3">WORKSPACE</p>
        <nav className="flex flex-col gap-2 mb-10" aria-label="Main Navigation">
          <button
            aria-label="Navigate to Task Board"
            onClick={() => setActiveTab("board")}
            className={`flex items-center gap-3 p-3 rounded-xl font-semibold transition ${
              activeTab === "board"
                ? "bg-primary/10 text-primary border border-primary/30"
                : "text-gray-400 hover:bg-[#1e2638] hover:text-white"
            }`}
          >
            <LayoutGrid className="w-5 h-5" /> Task Board
          </button>
          <button
            aria-label="Navigate to Team Chat"
            onClick={() => setActiveTab("chat")}
            className={`flex items-center gap-3 p-3 rounded-xl font-semibold transition ${
              activeTab === "chat"
                ? "bg-primary/10 text-primary border border-primary/30"
                : "text-gray-400 hover:bg-[#1e2638] hover:text-white"
            }`}
          >
            <MessageSquare className="w-5 h-5" /> Team Chat
          </button>
        </nav>

        {/* AI Panel */}
        <div className="mt-auto bg-bgMain border border-primary/20 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center gap-2 font-bold text-sm mb-4 relative z-10">
            <div className={`w-2.5 h-2.5 rounded-full bg-primary ${aiState.status === 'Processing' ? 'ai-pulse' : ''}`}></div>
            <span>AI Agent: <span className={aiState.status === 'Processing' ? 'text-secondary' : ''}>{aiState.status}</span></span>
          </div>
          <div className="h-20 overflow-y-auto text-xs text-gray-400 mb-4 flex flex-col gap-1 relative z-10">
            {aiState.logs.map((log, i) => (
              <p key={i} className="pl-2 border-l-2 border-[#232b42]">{log}</p>
            ))}
          </div>
          <button
            aria-label="Auto-Assign Tasks via AI"
            onClick={handleAutoAssign}
            disabled={isAIBusy}
            className="w-full py-2.5 bg-primary/10 text-primary border border-primary rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary hover:text-black hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
          >
            <Bot className="w-4 h-4" /> Auto-Assign Tasks
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">

        {/* ========== TASK BOARD VIEW ========== */}
        {activeTab === "board" && (
          <>
            <header className="flex justify-between items-center p-10">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">Project Horizon</h1>
                <p className="text-primary text-sm font-semibold uppercase tracking-wider mt-1">AI-Assisted Collaboration</p>
              </div>
              <button aria-label="Add New Task" onClick={() => setShowAddTask(true)} className="bg-white text-bgMain px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:-translate-y-1 hover:shadow-lg transition">
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </header>

            {/* Board */}
            <div className="flex gap-6 px-10 pb-10 flex-1 overflow-x-auto">
              {columns.map(col => (
                <div key={col.id} className="w-[320px] flex-shrink-0 flex flex-col">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b-2 border-[#232b42]">
                    <h2 className={`font-bold flex items-center gap-2 text-sm tracking-wide uppercase ${col.id === 'ai' ? 'text-secondary' : 'text-gray-400'}`}>
                      {col.icon} {col.title}
                    </h2>
                    <span className="bg-card text-white px-2.5 py-0.5 rounded-full text-xs font-bold border border-[#232b42]">
                      {tasks.filter(t => t.status === col.id).length}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar">
                    {tasks.filter(t => t.status === col.id).map(task => (
                      <div key={task.id} role="article" aria-label={`Task: ${task.title}`} className={`task-card bg-card p-5 rounded-xl border border-[#232b42] shadow-sm cursor-grab ${task.status === 'ai' ? 'ai-working' : ''}`}>
                        <h3 className="font-semibold mb-2">{task.title}</h3>
                        <p className="text-xs text-gray-400 leading-relaxed">{task.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ========== TEAM CHAT VIEW ========== */}
        {activeTab === "chat" && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Chat Header */}
            <header className="flex items-center gap-4 p-8 pb-4 border-b border-[#232b42]">
              <div className="bg-gradient-to-br from-primary to-secondary w-10 h-10 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">Team Chat</h1>
                <p className="text-primary text-xs font-semibold uppercase tracking-wider">SyncAI Assistant Online</p>
              </div>
              <div className="ml-auto flex items-center gap-2 text-xs text-gray-400">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                3 members online
              </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.sender === "system" ? (
                    <div className="w-full text-center">
                      <span className="text-xs text-gray-500 bg-[#1a2035] px-4 py-1.5 rounded-full">{msg.text}</span>
                    </div>
                  ) : (
                    <div className={`max-w-[70%] ${msg.sender === "user" ? "order-2" : ""}`}>
                      <div className={`flex items-center gap-2 mb-1.5 ${msg.sender === "user" ? "justify-end" : ""}`}>
                        {msg.sender === "ai" && (
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <Bot className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <span className="text-xs font-semibold text-gray-400">
                          {msg.sender === "ai" ? "SyncAI Agent" : "You"}
                        </span>
                        <span className="text-[10px] text-gray-600">{msg.time}</span>
                      </div>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.sender === "user"
                          ? "bg-primary/20 text-primary border border-primary/30 rounded-tr-md"
                          : "bg-card border border-[#232b42] text-gray-200 rounded-tl-md"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-6 border-t border-[#232b42]">
              <div className="flex items-center gap-3 bg-card border border-[#232b42] rounded-2xl p-2 pl-5 focus-within:border-primary/50 transition">
                <input
                  aria-label="Type your message"
                  type="text"
                  placeholder="Ask SyncAI anything... try 'status', 'help', or 'tasks'"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1 bg-transparent outline-none text-sm text-white placeholder-gray-500"
                />
                <button
                  aria-label="Send Message"
                  onClick={handleSendMessage}
                  className="bg-primary text-black w-10 h-10 rounded-xl flex items-center justify-center hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ========== ADD TASK MODAL ========== */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowAddTask(false)}>
          <div className="bg-card border border-[#232b42] rounded-2xl p-8 w-[460px] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-extrabold">Create New Task</h2>
              <button aria-label="Close Modal" onClick={() => setShowAddTask(false)} className="text-gray-400 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Task Title</label>
                <input
                  aria-label="Task Title"
                  type="text"
                  placeholder="e.g. Build user dashboard"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAddTask()}
                  autoFocus
                  className="w-full bg-bgMain border border-[#232b42] rounded-xl p-3 text-sm text-white placeholder-gray-500 outline-none focus:border-primary/50 transition"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Description</label>
                <textarea
                  aria-label="Task Description"
                  placeholder="Describe the task..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-bgMain border border-[#232b42] rounded-xl p-3 text-sm text-white placeholder-gray-500 outline-none focus:border-primary/50 transition resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowAddTask(false)} className="flex-1 py-3 rounded-xl border border-[#232b42] text-gray-400 font-semibold hover:bg-[#1e2638] hover:text-white transition">
                  Cancel
                </button>
                <button onClick={handleAddTask} className="flex-1 py-3 rounded-xl bg-primary text-black font-bold hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> Add to Backlog
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
