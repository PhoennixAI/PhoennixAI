'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { ArrowLeft, Send, Flame } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  meta?: string;
}

interface ConversationThread {
  id: string;
  title: string;
  subtitle: string;
  initials: string;
  messages: ChatMessage[];
}

const INITIAL_THREADS: ConversationThread[] = [
  {
    id: 'order-4471',
    title: 'Order #4471',
    subtitle: 'Refund request...',
    initials: 'JM',
    messages: [
      {
        id: 'm1',
        sender: 'user',
        text: "Hi, order #4471 hasn't arrived and it's been 9 days — can I get a refund?",
      },
      {
        id: 'm2',
        sender: 'ai',
        text: "I've checked the carrier status — it's been delayed in transit. I've issued a full refund to your original payment method, processing in 3–5 days.",
        meta: 'Resolved in 1 turn · 240ms',
      },
    ],
  },
  {
    id: 'shipping-delay',
    title: 'Shipping delay',
    subtitle: 'Resolved',
    initials: 'AK',
    messages: [
      {
        id: 's1',
        sender: 'user',
        text: 'Can you confirm the updated delivery window for shipment #8829?',
      },
      {
        id: 's2',
        sender: 'ai',
        text: 'Shipment #8829 cleared regional sorting at 06:14 UTC and is scheduled for delivery tomorrow between 10:00 and 13:00. Tracking alerts have been enabled on your account.',
        meta: 'Resolved in 1 turn · 195ms',
      },
    ],
  },
  {
    id: 'billing-question',
    title: 'Billing question',
    subtitle: 'Resolved',
    initials: 'LR',
    messages: [
      {
        id: 'b1',
        sender: 'user',
        text: 'We need a VAT-compliant copy of last month’s enterprise invoice sent to finance.',
      },
      {
        id: 'b2',
        sender: 'ai',
        text: 'Done — invoice #INV-2026-0912 with your registered VAT ID has been generated and dispatched to your billing contact on file.',
        meta: 'Resolved in 1 turn · 212ms',
      },
    ],
  },
];

function buildSimulatedReply(userText: string): { text: string; latency: number } {
  const lower = userText.toLowerCase();
  const latency = 185 + Math.floor((userText.length * 7) % 90);
  if (lower.includes('refund') || lower.includes('return') || lower.includes('cancel')) {
    return {
      text: "I've verified your eligibility against our order ledger and triggered an instant refund to your original payment method. You'll receive a confirmation receipt within 2 minutes.",
      latency,
    };
  }
  if (lower.includes('invoice') || lower.includes('bill') || lower.includes('payment') || lower.includes('vat')) {
    return {
      text: "I've retrieved your account billing record with PII automatically redacted in transit and dispatched an updated PDF statement to your registered finance address.",
      latency,
    };
  }
  if (lower.includes('ship') || lower.includes('track') || lower.includes('deliver') || lower.includes('order')) {
    return {
      text: "I've queried the carrier API in real time — your parcel is currently in local transit and scheduled for delivery within the next 24 hours. Priority SMS notifications are now active.",
      latency,
    };
  }
  return {
    text: "I've classified this ticket locally on our private Llama 3 node, checked your internal CRM state with zero external data leakage, and logged the resolution workflow to your account.",
    latency,
  };
}

export default function HelpdeskSandboxPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  const [threads, setThreads] = useState<ConversationThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('order-4471');
  const [draftMessage, setDraftMessage] = useState('');

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftMessage.trim();
    if (!trimmed) return;

    const reply = buildSimulatedReply(trimmed);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'ai',
      text: reply.text,
      meta: `Resolved in 1 turn · ${reply.latency}ms`,
    };

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              messages: [...thread.messages, userMsg, aiMsg],
            }
          : thread
      )
    );
    setDraftMessage('');
  };

  return (
    <div className="sandbox-page-wrapper">
      <Navbar
        onOpenConnect={handleOpenConnect}
        onOpenDemo={() => setVideoModalOpen(true)}
      />

      <main className="sandbox-main">
        <div className="container">
          <Link href="/solutions-hub/in-house-labs" className="sandbox-back-link">
            <ArrowLeft size={14} />
            <span>BACK</span>
          </Link>

          <div className="sandbox-header-block">
            <div className="partners-pill-badge">
              <span className="dot" />
              LIVE SANDBOX NODE
            </div>
            <h1 className="sandbox-page-title">AI Customer Helpdesk</h1>
          </div>

          <div className="sandbox-grid">
            {/* Left: Interactive Helpdesk Window */}
            <div className="sandbox-window">
              <div className="lab-window-bar">
                <span className="lab-dot dot-amber" />
                <span className="lab-dot dot-olive" />
                <span className="lab-dot dot-slate" />
              </div>

              <div className="sandbox-helpdesk-body">
                {/* Sidebar Conversations */}
                <aside className="sandbox-helpdesk-sidebar">
                  <div className="lab-sidebar-heading">CONVERSATIONS</div>
                  <div className="sandbox-thread-list">
                    {threads.map((thread) => {
                      const isSelected = thread.id === activeThread.id;
                      return (
                        <button
                          key={thread.id}
                          type="button"
                          onClick={() => setActiveThreadId(thread.id)}
                          className={`sandbox-thread-btn ${isSelected ? 'active' : ''}`}
                        >
                          <div className="sandbox-thread-title">{thread.title}</div>
                          <div className="sandbox-thread-sub">{thread.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Chat Workspace */}
                <div className="sandbox-chat-pane">
                  <div className="sandbox-chat-messages">
                    {activeThread.messages.map((msg) =>
                      msg.sender === 'user' ? (
                        <div key={msg.id} className="lab-msg-user-row">
                          <span className="lab-avatar-initials">{activeThread.initials}</span>
                          <div className="lab-bubble-user">{msg.text}</div>
                        </div>
                      ) : (
                        <div key={msg.id} className="sandbox-ai-msg-group">
                          <div className="lab-msg-ai-row">
                            <div className="lab-bubble-ai">{msg.text}</div>
                            <span className="lab-avatar-ai" aria-hidden="true">
                              <Flame size={13} />
                            </span>
                          </div>
                          {msg.meta && (
                            <div className="sandbox-ai-meta">{msg.meta}</div>
                          )}
                        </div>
                      )
                    )}
                  </div>

                  {/* Interactive Message Composer */}
                  <form onSubmit={handleSendMessage} className="sandbox-composer">
                    <input
                      type="text"
                      value={draftMessage}
                      onChange={(e) => setDraftMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="sandbox-composer-input"
                      aria-label="Type a message to the AI Helpdesk sandbox"
                    />
                    <button
                      type="submit"
                      className="sandbox-send-btn"
                      aria-label="Send message"
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Right: Architecture Specs Card */}
            <aside className="sandbox-info-card">
              <div>
                <h2 className="sandbox-info-title">Automate Support, Keep Data Secure</h2>
                <p className="sandbox-info-desc">
                  Resolve complex enterprise support tickets instantly without paying expensive
                  external API fees. This system automatically categorizes incoming requests,
                  executes customer workflows, and redacts sensitive data in real time. Because it
                  runs locally on a private infrastructure, your internal company data never leaks
                  to public networks.
                </p>

                <div className="sandbox-spec-section-label">SYSTEM ARCHITECTURE</div>

                <div className="sandbox-spec-item">
                  <div className="sandbox-spec-key">DEPLOYMENT STATE</div>
                  <div className="sandbox-spec-val sandbox-spec-status">
                    <span className="sandbox-status-dot" />
                    Active Beta
                  </div>
                </div>

                <div className="sandbox-spec-item">
                  <div className="sandbox-spec-key">API LATENCY</div>
                  <div className="sandbox-spec-val">240ms • Optimized</div>
                </div>

                <div className="sandbox-spec-item">
                  <div className="sandbox-spec-key">CORE ENGINE</div>
                  <div className="sandbox-spec-val">Private Llama 3 Infrastructure</div>
                </div>
              </div>

              <div className="sandbox-info-footer">
                <button
                  type="button"
                  className="sandbox-blueprint-btn"
                  onClick={() =>
                    handleOpenConnect('Deployment Blueprint: AI Customer Helpdesk')
                  }
                >
                  GET DEPLOYMENT BLUEPRINT
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer onOpenDemo={() => setVideoModalOpen(true)} />

      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />

      <ConnectModal
        isOpen={connectModalOpen}
        initialTopic={connectTopic}
        onClose={() => {
          setConnectModalOpen(false);
          setConnectTopic(undefined);
        }}
      />
    </div>
  );
}

