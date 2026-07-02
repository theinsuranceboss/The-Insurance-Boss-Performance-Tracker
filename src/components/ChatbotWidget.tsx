import { useState, useRef, useEffect, useCallback } from 'react';
import { useAppStore } from '@/lib/useAppStore';
import { googleSheetsService } from '@/lib/googleSheets';
import { MessageSquare, X, Send, RefreshCw, Bot, User } from 'lucide-react';
import './chatbot-widget.css';

// ── Config ──
const GEMINI_API_KEY = 'AIzaSyCu20SwPp_WGo5TZ03J-B11c3dOlhqbs8M';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
const KB_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// ── Types ──
interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
}

interface KBDocument {
  name: string;
  type: string;
  folder: string;
  content: string;
  lastUpdated: string;
}

interface KnowledgeBase {
  documents: KBDocument[];
  totalFiles: number;
  lastUpdated: string;
}

// ── Helpers ──
function formatBotHtml(text: string): string {
  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^[-•]\s+(.+)/gm, '<li>$1</li>')
    .replace(/^\d+\.\s+(.+)/gm, '<li>$1</li>');

  // Wrap consecutive <li> in <ul>
  html = html.replace(/((?:<li>.*?<\/li>\s*)+)/g, '<ul>$1</ul>');
  // Convert line breaks
  html = html.replace(/\n/g, '<br/>');
  return html;
}

// ── Component ──
export function ChatbotWidget({ inlineMode: propInlineMode = false }: { inlineMode?: boolean }) {
  const user = useAppStore((s) => s.user);
  const assistantMode = useAppStore((s) => s.assistantMode);
  const assistantUrl = useAppStore((s) => s.assistantKnowledgeBaseUrl);
  const assistantLoadingBarVisible = useAppStore((s) => s.assistantLoadingBarVisible);

  const inlineMode = assistantMode === 'window' ? true : (assistantMode === 'floating' ? false : propInlineMode);

  const [isOpen, setIsOpen] = useState(inlineMode); // always open in inline mode
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [kb, setKb] = useState<KnowledgeBase | null>(null);
  const [isLoadingKB, setIsLoadingKB] = useState(false);
  const [kbError, setKbError] = useState('');
  const [showBadge, setShowBadge] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const kbTimestamp = useRef<number>(0);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  // ── Fetch Knowledge Base ──
  const fetchKB = useCallback(async (force = false) => {
    if (!force && kb && Date.now() - kbTimestamp.current < KB_CACHE_TTL) return;
    setIsLoadingKB(true);
    setKbError('');
    try {
      const data = await googleSheetsService.getKnowledgeBase();
      if (data && data.documents) {
        setKb(data);
        kbTimestamp.current = Date.now();
      } else {
        setKbError('No knowledge base found. Deploy the updated backend.');
      }
    } catch {
      setKbError('Could not load knowledge base.');
    } finally {
      setIsLoadingKB(false);
    }
  }, [kb]);

  // Load KB on first open
  useEffect(() => {
    if (isOpen && !kb && !isLoadingKB) fetchKB();
  }, [isOpen, kb, isLoadingKB, fetchKB]);

  // ── Build System Prompt ──
  const buildSystemPrompt = useCallback(() => {
    const userName = user?.name || 'Team Member';
    const userRole = user?.role || 'user';

    let kbContext = 'Knowledge base is still loading...';
    if (kb && kb.documents.length > 0) {
      kbContext = kb.documents
        .map((d) => `[${d.folder}] ${d.name} (${d.type}):\n${d.content}`)
        .join('\n\n---\n\n');
    }

    if (assistantUrl) {
      kbContext += `\n\nEXTERNAL KNOWLEDGE BASE LINK PROVIDED BY ADMIN: ${assistantUrl}\nIf the user asks for a document or link, you can provide this link.`;
    }

    return `You are "DIG Assistant", the internal AI assistant for Dwyer Insurance Group.
You help agents and admins with questions about training, processes, sales techniques, objection handling, company procedures, and tools.

CURRENT USER: ${userName} (${userRole})

YOUR KNOWLEDGE BASE (from company Google Drive training folders):
${kbContext}

RULES:
- Answer ONLY based on the knowledge base above.
- Be concise, professional, and supportive.
- When referencing information, mention the source document name.
- For audio/video files, tell the user they can find the recording by name in the training library.
- If you truly don't know, say "I don't have that information in my training documents. Please ask your manager or check the Google Drive folders directly."
- Use bold for key terms. Use bullet points for lists.
- Never make up information not in the knowledge base.`;
  }, [user, kb]);

  // ── Send Message ──
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversation history for Gemini (last 10 messages)
      const recentHistory = [...messages.slice(-10), userMsg];
      const contents = [
        { role: 'user', parts: [{ text: buildSystemPrompt() }] },
        { role: 'model', parts: [{ text: 'Understood. I am DIG Assistant. I will answer based only on the knowledge base provided, cite sources, and be helpful to the team.' }] },
        ...recentHistory.map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        })),
      ];

      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents }),
      });

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
        || 'Sorry, I couldn\'t generate a response. Please try again.';

      setMessages((prev) => [...prev, { id: `b-${Date.now()}`, role: 'bot', content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, role: 'bot', content: 'Connection error. Please try again in a moment.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
    setTimeout(() => {
      sendMessage();
    }, 50);
  };

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
    setShowBadge(false);
  };

  // ── Quick Suggestions ──
  const suggestions = [
    'How do I handle objections?',
    'What is the onboarding schedule?',
    'Explain the auto quote process',
  ];

  // ── Render ──
  return (
    <>
      {/* Floating Toggle — hidden in inline mode */}
      {!inlineMode && (
        <button
          className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
          onClick={toggleOpen}
          aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
          id="chatbot-toggle-btn"
        >
          {isOpen ? <X size={24} /> : <MessageSquare size={26} />}
          {showBadge && !isOpen && <span className="chatbot-badge">?</span>}
        </button>
      )}

      {/* Chat Panel — always visible in inline mode, toggled otherwise */}
      {isOpen && (
        <div
          className="chatbot-panel"
          id="chatbot-panel"
          style={inlineMode ? {
            position: 'relative',
            bottom: 'auto',
            right: 'auto',
            width: '100%',
            height: '600px',
            maxWidth: '100%',
            borderRadius: '0',
            boxShadow: 'none',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
          } : undefined}
        >
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-avatar">
              <Bot size={22} />
            </div>
            <div className="chatbot-header-info">
              <h4 className="chatbot-header-title">DIG Assistant</h4>
              <p className="chatbot-header-subtitle">
                <span className="chatbot-header-dot" />
                Dwyer Insurance Group AI
              </p>
            </div>
            <div className="chatbot-header-actions">
              <button
                className={`chatbot-header-btn ${isLoadingKB ? 'refreshing' : ''}`}
                onClick={() => fetchKB(true)}
                title="Refresh knowledge base"
                disabled={isLoadingKB}
              >
                <RefreshCw size={15} />
              </button>
              {/* Only show close button in floating mode */}
              {!inlineMode && (
                <button className="chatbot-header-btn" onClick={toggleOpen} title="Close">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* KB Status Bar */}
          {assistantLoadingBarVisible && (
            <div className={`chatbot-kb-bar ${kbError ? 'error' : isLoadingKB ? 'loading' : ''}`}>
              {isLoadingKB ? (
                <span>⏳ Loading knowledge base...</span>
              ) : kbError ? (
                <span>⚠ {kbError}</span>
              ) : kb ? (
                <>
                  <span>📚 {kb.totalFiles} training documents loaded</span>
                  <span>Updated {new Date(kb.lastUpdated).toLocaleTimeString()}</span>
                </>
              ) : (
                <span>Ready</span>
              )}
            </div>
          )}

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.length === 0 && (
              <div className="chatbot-welcome">
                <div className="chatbot-welcome-icon">
                  <Bot size={28} />
                </div>
                <h3>Hi{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! 👋</h3>
                <p>
                  I'm your DIG training assistant. Ask me anything about processes,
                  objection handling, sales techniques, or company procedures.
                </p>
                <div className="chatbot-suggestions">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      className="chatbot-suggestion-btn"
                      onClick={() => handleSuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={`chatbot-msg ${msg.role}`}>
                <div className="chatbot-msg-icon">
                  {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                </div>
                <div
                  className="chatbot-msg-bubble"
                  dangerouslySetInnerHTML={{
                    __html: msg.role === 'bot' ? formatBotHtml(msg.content) : msg.content,
                  }}
                />
              </div>
            ))}

            {isLoading && (
              <div className="chatbot-typing">
                <div className="chatbot-msg-icon" style={{ background: 'linear-gradient(135deg, #0033a0, #45bce5)', color: 'white', width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={14} />
                </div>
                <div className="chatbot-typing-dots">
                  <div className="chatbot-typing-dot" />
                  <div className="chatbot-typing-dot" />
                  <div className="chatbot-typing-dot" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chatbot-input-area">
            <div className="chatbot-input-row">
              <input
                ref={inputRef}
                type="text"
                className="chatbot-input"
                placeholder="Ask about training, processes, objections..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                id="chatbot-input-field"
              />
              <button
                className="chatbot-send-btn"
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                title="Send message"
                id="chatbot-send-btn"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
