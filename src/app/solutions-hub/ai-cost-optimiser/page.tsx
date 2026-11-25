'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ConnectModal from '@/components/ConnectModal';
import VideoModal from '@/components/VideoModal';
import { ArrowLeft } from 'lucide-react';

interface RoutedTask {
  id: string;
  task: string;
  model: 'Claude-Opus' | 'GPT-4o' | 'Haiku-Lite';
  complexity: 'high complexity' | 'mid complexity' | 'low complexity';
  latencyMs: number;
  highlighted?: boolean;
}

const INITIAL_QUEUE: RoutedTask[] = [
  {
    id: 't1',
    task: 'Summarize 40pg contract',
    model: 'Claude-Opus',
    complexity: 'high complexity',
    latencyMs: 210,
  },
  {
    id: 't2',
    task: 'Classify support ticket',
    model: 'Haiku-Lite',
    complexity: 'low complexity',
    latencyMs: 38,
    highlighted: true,
  },
  {
    id: 't3',
    task: 'Draft marketing email',
    model: 'GPT-4o',
    complexity: 'mid complexity',
    latencyMs: 142,
  },
];

function classifyTask(input: string): Omit<RoutedTask, 'id' | 'task'> {
  const lower = input.toLowerCase();
  if (
    lower.includes('contract') ||
    lower.includes('audit') ||
    lower.includes('architect') ||
    lower.includes('analyze') ||
    lower.includes('legal') ||
    lower.includes('40') ||
    input.length > 55
  ) {
    return {
      model: 'Claude-Opus',
      complexity: 'high complexity',
      latencyMs: 195 + (input.length % 35),
    };
  }
  if (
    lower.includes('classify') ||
    lower.includes('tag') ||
    lower.includes('extract') ||
    lower.includes('triage') ||
    lower.includes('route') ||
    lower.includes('ticket') ||
    input.length < 24
  ) {
    return {
      model: 'Haiku-Lite',
      complexity: 'low complexity',
      latencyMs: 32 + (input.length % 18),
      highlighted: true,
    };
  }
  return {
    model: 'GPT-4o',
    complexity: 'mid complexity',
    latencyMs: 128 + (input.length % 28),
  };
}

export default function CostOptimiserSandboxPage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connectTopic, setConnectTopic] = useState<string | undefined>(undefined);

  const [taskInput, setTaskInput] = useState('');
  const [queue, setQueue] = useState<RoutedTask[]>(INITIAL_QUEUE);

  const avgLatency = Math.round(
    queue.reduce((acc, item) => acc + item.latencyMs, 0) / queue.length
  );

  const handleOpenConnect = (topic?: string) => {
    setConnectTopic(topic);
    setConnectModalOpen(true);
  };

  const handleRouteTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = taskInput.trim();
    if (!trimmed) return;

    const classification = classifyTask(trimmed);
    const newEntry: RoutedTask = {
      id: `task-${Date.now()}`,
      task: trimmed,
      ...classification,
    };

    setQueue((prev) => [newEntry, ...prev.slice(0, 5)]);
    setTaskInput('');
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
            <h1 className="sandbox-page-title">AI Cost Optimiser</h1>
          </div>

          <div className="sandbox-grid">
            {/* Left: Interactive Router Sandbox */}
            <div className="sandbox-router-frame">
              <div className="sandbox-router-bar">
                <span className="lab-dot dot-amber" />
                <span className="lab-dot dot-olive" />
                <span className="lab-dot dot-slate" />
              </div>

              <div className="sandbox-router-inner">
                <div className="sandbox-router-label">SUBMIT A TASK TO THE ROUTER</div>

                <form onSubmit={handleRouteTask} className="sandbox-router-form">
                  <input
                    type="text"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    placeholder="e.g. Summarize this 40-page contract"
                    className="sandbox-router-input"
                    aria-label="Submit a task to the router"
                  />
                  <button type="submit" className="sandbox-route-btn">
                    ROUTE TASK
                  </button>
                </form>

                <div className="sandbox-router-label" style={{ marginTop: '24px' }}>
                  REQUEST QUEUE
                </div>

                <div className="sandbox-queue-list">
                  {queue.map((item) => (
                    <div
                      key={item.id}
                      className={`sandbox-queue-row ${item.highlighted ? 'highlighted' : ''}`}
                    >
                      <div className="sandbox-queue-task">{item.task}</div>
                      <div className="sandbox-queue-model">→ {item.model}</div>
                      <div className="sandbox-queue-complexity">{item.complexity}</div>
                      <div className="sandbox-queue-latency">{item.latencyMs}ms</div>
                    </div>
                  ))}
                </div>

                <div className="sandbox-router-stats">
                  <div className="sandbox-stat-box">
                    <div className="sandbox-stat-val">3</div>
                    <div className="sandbox-stat-label">MODELS ONLINE</div>
                  </div>
                  <div className="sandbox-stat-box">
                    <div className="sandbox-stat-val">{avgLatency}ms</div>
                    <div className="sandbox-stat-label">AVG LATENCY</div>
                  </div>
                  <div className="sandbox-stat-box">
                    <div className="sandbox-stat-val">32%</div>
                    <div className="sandbox-stat-label">COST SAVED</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Architecture Specs Card */}
            <aside className="sandbox-info-card">
              <div>
                <h2 className="sandbox-info-title">Stop overpaying for compute</h2>
                <p className="sandbox-info-desc">
                  Our platform dynamically analyzes every incoming request in real time. It routes
                  complex tasks to heavy-duty models and simple tasks to lightning-fast, low-cost
                  engines. By ensuring you only pay for the precise computing power each task
                  actually demands, the system automatically slashes your monthly AI infrastructure
                  bills by 32% with zero loss in quality.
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
                  <div className="sandbox-spec-val">90ms • Optimized</div>
                </div>

                <div className="sandbox-spec-item">
                  <div className="sandbox-spec-key">CORE ENGINE</div>
                  <div className="sandbox-spec-val">Model-Agnostic Routing Layer</div>
                </div>
              </div>

              <div className="sandbox-info-footer">
                <button
                  type="button"
                  className="sandbox-blueprint-btn"
                  onClick={() =>
                    handleOpenConnect('Deployment Blueprint: AI Cost Optimiser')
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

