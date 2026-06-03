import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Search, Phone, Video, MoreVertical, ArrowLeft, Loader2, Plus } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import EmptyState from "../components/common/EmptyState";
import { SkeletonTable } from "../components/common/Skeletons";
import chatService from "../services/chatService";
import { useAuth } from "../context/AuthContext";
import useDebounce from "../hooks/useDebounce";

function ConversationItem({ conv, active, onClick }) {
  const lastMsg = conv.last_message?.text || conv.last_message?.content || "";
  const unread  = conv.unread_count || 0;
  const name    = conv.other_participant?.full_name || conv.name || "Unknown";
  const time    = conv.last_message?.created_at
    ? new Date(conv.last_message.created_at).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })
    : "";

  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:bg-slate-50 dark:hover:bg-slate-700/50 border-l-2 ${
        active ? "bg-blue-50/70 dark:bg-blue-900/20 border-gov-blue" : "border-transparent"
      }`}>
      <div className="relative flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gov-blue flex items-center justify-center text-white font-bold text-sm">
          {name[0]}
        </div>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-gov-red text-white text-[9px] font-black rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className={`text-sm font-semibold truncate ${active ? "text-gov-blue dark:text-blue-300" : "text-slate-800 dark:text-slate-100"}`}>
            {name}
          </p>
          <span className="text-[10px] text-slate-400 flex-shrink-0">{time}</span>
        </div>
        <p className={`text-xs truncate mt-0.5 ${unread > 0 ? "font-semibold text-slate-700 dark:text-slate-200" : "text-slate-400"}`}>
          {lastMsg || "No messages yet"}
        </p>
      </div>
    </button>
  );
}

function MessageBubble({ msg, isMe }) {
  const text = msg.text || msg.content || "";
  const time = msg.created_at
    ? new Date(msg.created_at).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })
    : msg.time || "";
  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"} mb-2`}>
      {!isMe && (
        <div className="w-7 h-7 rounded-lg bg-gov-blue flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 self-end mb-0.5">
          {(msg.sender_name || "?")[0]}
        </div>
      )}
      <div className={isMe ? "bubble-sent" : "bubble-received"}>
        <p className="leading-relaxed">{text}</p>
        <p className={`text-[10px] mt-1 ${isMe ? "text-white/60" : "text-slate-400"}`}>{time}</p>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv,    setActiveConv]    = useState(null);
  const [messages,      setMessages]      = useState([]);
  const [input,         setInput]         = useState("");
  const [showList,      setShowList]      = useState(true);
  const [loadingConvs,  setLoadingConvs]  = useState(true);
  const [loadingMsgs,   setLoadingMsgs]   = useState(false);
  const [sendingMsg,    setSendingMsg]    = useState(false);
  const [searchRaw,     setSearchRaw]     = useState("");
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const search    = useDebounce(searchRaw, 300);

  // Load conversations
  useEffect(() => {
    setLoadingConvs(true);
    chatService.conversations()
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.results || []);
        setConversations(list);
      })
      .catch(() => {})
      .finally(() => setLoadingConvs(false));
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (!activeConv) return;
    setLoadingMsgs(true);
    chatService.messages(activeConv.id)
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.results || []);
        setMessages(list.reverse ? list : list); // newest last
      })
      .catch(() => setMessages([]))
      .finally(() => setLoadingMsgs(false));
    // Mark as read
    chatService.markRead(activeConv.id).catch(() => {});
  }, [activeConv?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || !activeConv || sendingMsg) return;
    setInput("");
    setSendingMsg(true);
    // Optimistic update
    const tempMsg = { id: Date.now(), text, created_at: new Date().toISOString(), sender: user?.id, is_mine: true };
    setMessages(ms => [...ms, tempMsg]);
    try {
      const real = await chatService.send(activeConv.id, text);
      setMessages(ms => ms.map(m => m.id === tempMsg.id ? real : m));
      // Update last message in conversations list
      setConversations(cs => cs.map(c =>
        c.id === activeConv.id ? { ...c, last_message: real } : c
      ));
    } catch {
      // Remove optimistic message on failure
      setMessages(ms => ms.filter(m => m.id !== tempMsg.id));
    } finally {
      setSendingMsg(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const filteredConvs = conversations.filter(c => {
    const name = c.other_participant?.full_name || c.name || "";
    return !search || name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex gap-0 -m-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
        {/* Conversation list */}
        <div className={`${showList ? "flex" : "hidden md:flex"} flex-col w-full md:w-72 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 flex-shrink-0`}>
          <div className="p-4 border-b border-slate-100 dark:border-slate-700">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-3">Messages</h2>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
              <input className="input text-sm pl-8 py-2" placeholder="Search conversations…"
                value={searchRaw} onChange={e => setSearchRaw(e.target.value)}/>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingConvs ? (
              <div className="p-4"><SkeletonTable rows={4}/></div>
            ) : filteredConvs.length === 0 ? (
              <EmptyState icon="inbox" title="No conversations" desc="Start a chat from an applicant or job posting."/>
            ) : (
              filteredConvs.map(conv => (
                <ConversationItem
                  key={conv.id} conv={conv}
                  active={activeConv?.id === conv.id}
                  onClick={() => { setActiveConv(conv); setShowList(false); }}
                />
              ))
            )}
          </div>
        </div>

        {/* Message panel */}
        <div className={`${!showList ? "flex" : "hidden md:flex"} flex-col flex-1 bg-white dark:bg-slate-800 min-w-0`}>
          {activeConv ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700">
                <button onClick={() => setShowList(true)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400">
                  <ArrowLeft size={18}/>
                </button>
                <div className="w-9 h-9 rounded-xl bg-gov-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {(activeConv.other_participant?.full_name || activeConv.name || "?")[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    {activeConv.other_participant?.full_name || activeConv.name}
                  </p>
                  <p className="text-xs text-slate-400 capitalize">
                    {activeConv.other_participant?.role || "PESO System"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                    <MoreVertical size={16}/>
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-0.5">
                {loadingMsgs ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 size={24} className="animate-spin text-gov-blue"/>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
                    No messages yet. Say hello!
                  </div>
                ) : (
                  messages.map(msg => (
                    <MessageBubble
                      key={msg.id} msg={msg}
                      isMe={msg.is_mine || msg.sender === user?.id}
                    />
                  ))
                )}
                <div ref={bottomRef}/>
              </div>

              {/* Input */}
              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message… (Enter to send)"
                    className="input flex-1 resize-none text-sm py-2.5 max-h-32"
                    style={{ minHeight: "42px" }}
                  />
                  <button onClick={handleSend}
                    disabled={!input.trim() || sendingMsg}
                    className="flex-shrink-0 w-10 h-10 rounded-xl bg-gov-blue text-white flex items-center justify-center hover:bg-gov-blue-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                    {sendingMsg ? <Loader2 size={16} className="animate-spin"/> : <Send size={15}/>}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4">
                  <Send size={28} className="text-slate-300 dark:text-slate-500"/>
                </div>
                <p className="font-bold text-slate-600 dark:text-slate-300">Select a conversation</p>
                <p className="text-sm text-slate-400 mt-1">Choose from your existing conversations</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
