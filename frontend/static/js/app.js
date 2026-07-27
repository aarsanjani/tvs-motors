/**
 * ==============================================================================
 * TVS MOTORS MULTI-AGENT DYNAMIC CLIENT COMPONENT FACTORY & SSE PARSER ENGINE
 * Architecture: Reactive SSE Parser, Dynamic Component Factory, Active Topology Glow
 * ==============================================================================
 */

class TVSMultiAgentEngine {
    constructor() {
        this.streamApiUrl = '/api/chat/stream';
        this.liveApiUrl = '/api/chat/live';
        this.metricsApiUrl = '/api/dashboard/metrics';
        this.chatTerminalId = 'chat-terminal';
        this.topologyContainerId = 'live-topology-graph-container';
        this.dynamicDockId = 'dynamic-widget-dock';
        this.currentEventSource = null;
        this.apiMode = 'sse'; // 'sse' or 'live'
        this.liveSessionId = `tvs-live-${Date.now()}`;

        // Active node state tracker
        this.agentNodes = {
            'TVS_Lead_Orchestrator': 'node-orchestrator',
            'supply_chain_agent': 'node-supply_chain_agent',
            'kyc_agent': 'node-kyc_agent',
            'process_reimagination_agent': 'node-process_reimagination_agent',
            'autonomous_roadmap_agent': 'node-autonomous_roadmap_agent'
        };

        this.init();
    }

    setMode(mode) {
        this.apiMode = mode;
        const sseBtn = document.getElementById('mode-btn-sse');
        const liveBtn = document.getElementById('mode-btn-live');
        if (mode === 'live') {
            if (sseBtn) sseBtn.classList.remove('active');
            if (liveBtn) liveBtn.classList.add('active');
            this.appendSystemNotice("⚡ Switched to Gemini Live API Mode (Bidirectional Multi-Turn Chat, Low-Latency Session Active).");
        } else {
            if (liveBtn) liveBtn.classList.remove('active');
            if (sseBtn) sseBtn.classList.add('active');
            this.appendSystemNotice("Switched to Standard SSE Telemetry Mode (Multi-Agent Trace Streaming).");
        }
    }

    appendSystemNotice(msg) {
        const terminal = document.getElementById(this.chatTerminalId);
        const bubble = document.createElement("div");
        bubble.className = "bubble-system";
        bubble.innerHTML = `<i class="fa-solid fa-bolt" style="color: var(--accent-gold);"></i> <div><strong>System Mode:</strong> <p>${msg}</p></div>`;
        terminal.appendChild(bubble);
        terminal.scrollTop = terminal.scrollHeight;
    }

    /**
     * Executes prompt turn based on selected API mode
     */
    processPrompt(userPrompt) {
        if (this.apiMode === 'live') {
            this.establishGeminiLiveTurn(userPrompt);
        } else {
            this.establishStream(userPrompt);
        }
    }

    /**
     * Gemini Live API Multi-Turn Interaction Handler with Voice Support
     */
    async establishGeminiLiveTurn(userPrompt, inputType = "text") {
        const terminal = document.getElementById(this.chatTerminalId);
        
        // Append user prompt bubble
        const userBubble = document.createElement("div");
        userBubble.className = "bubble-system";
        userBubble.style.borderColor = inputType === "voice" ? "var(--accent-red)" : "var(--accent-purple)";
        
        const badgeIcon = inputType === "voice" 
            ? `<i class="fa-solid fa-microphone" style="color: var(--accent-red);"></i>` 
            : `<i class="fa-solid fa-user-gear"></i>`;
            
        const badgeTitle = inputType === "voice" 
            ? `Operator Voice Input (Gemini Live)` 
            : `Operator Prompt (Gemini Live Mode)`;

        userBubble.innerHTML = `${badgeIcon} <div><strong>${badgeTitle}:</strong> <p>${userPrompt}</p></div>`;
        terminal.appendChild(userBubble);
        terminal.scrollTop = terminal.scrollHeight;

        this.setNodeActive('node-orchestrator');

        try {
            const res = await fetch(this.liveApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: userPrompt,
                    session_id: this.liveSessionId,
                    mode: 'gemini_live',
                    input_type: inputType
                })
            });

            if (!res.ok) throw new Error("Gemini Live API call failed");
            const data = await res.json();

            // Append Live API model response bubble
            const modelBubble = document.createElement("div");
            modelBubble.className = "bubble-thought";
            modelBubble.style.borderLeft = "3px solid var(--accent-gold)";
            modelBubble.style.background = "hsla(42, 95%, 55%, 0.08)";
            modelBubble.innerHTML = `
                <i class="fa-solid fa-bolt" style="color: var(--accent-gold);"></i> 
                <div>
                    <strong>Gemini Live API (Multi-Turn #${data.turn_count} | ${data.latency_ms}ms latency):</strong>
                    <p style="color: var(--text-primary); font-weight: 500; margin-top: 4px;">${data.response_text}</p>
                    <span style="font-size: 10px; color: var(--accent-green); display: flex; align-items: center; gap: 8px; margin-top: 4px;">
                        <span><i class="fa-solid fa-signal"></i> Session Active</span>
                        <span><i class="fa-solid fa-microphone-lines"></i> Codec: PCM 16kHz</span>
                        <span><i class="fa-solid fa-volume-high"></i> Audio Stream Ready</span>
                    </span>
                </div>
            `;
            terminal.appendChild(modelBubble);
            terminal.scrollTop = terminal.scrollHeight;
        } catch (err) {
            console.error("Gemini Live API Turn error:", err);
        } finally {
            this.resetNodeStates();
        }
    }

    init() {
        this.fetchMetrics();
        this.renderInitialTopologyGraph();
        // Periodically refresh telemetry KPI metrics
        setInterval(() => this.fetchMetrics(), 15000);
    }

    renderInitialTopologyGraph() {
        this.updateTopologyGraph(
            "TVS_Lead_Orchestrator",
            "Specialist_Agent_Mesh",
            "Active Execution Topology (Ready for prompt sequence or click 'Visualize Execution')"
        );
    }

    /**
     * Fetches real-time telemetry metrics for KPI grid
     */
    async fetchMetrics() {
        try {
            const res = await fetch(this.metricsApiUrl);
            if (!res.ok) return;
            const data = await res.json();
            
            if (data.supply_chain) {
                document.getElementById('kpi-risk-index').innerText = `${data.supply_chain.global_risk_index}%`;
                document.getElementById('kpi-capacity').innerText = `${data.supply_chain.tier1_supplier_health}%`;
            }
            if (data.kyc_dealers) {
                document.getElementById('kpi-dealers').innerText = Number(data.kyc_dealers.total_dealers_onboarded).toLocaleString();
            }
            if (data.process_reimagination) {
                document.getElementById('kpi-cycle').innerText = `${data.process_reimagination.avg_cycle_reduction_pct}%`;
            }
        } catch (err) {
            console.warn("Metrics polling notice:", err);
        }
    }

    /**
     * Establishes reactive SSE stream pipeline
     */
    establishStream(userPrompt) {
        if (this.currentEventSource) {
            this.currentEventSource.close();
        }

        const terminal = document.getElementById(this.chatTerminalId);
        
        // Append user prompt bubble
        const userBubble = document.createElement("div");
        userBubble.className = "bubble-system";
        userBubble.style.borderColor = "var(--accent-blue)";
        userBubble.innerHTML = `<i class="fa-solid fa-user-gear"></i> <div><strong>Operator Prompt:</strong> <p>${userPrompt}</p></div>`;
        terminal.appendChild(userBubble);
        terminal.scrollTop = terminal.scrollHeight;

        // Predictive Handoff Glow: Set Lead Orchestrator active
        this.setNodeActive('node-orchestrator');

        const queryUrl = `${this.streamApiUrl}?prompt=${encodeURIComponent(userPrompt)}&session_id=tvs-exec-${Date.now()}`;
        this.currentEventSource = new EventSource(queryUrl);

        this.currentEventSource.onmessage = (event) => {
            try {
                const frame = JSON.parse(event.data);
                this.routeRpcFrame(frame);
            } catch (err) {
                console.error("Malformed SSE frame payload:", err);
            }
        };

        this.currentEventSource.onerror = (err) => {
            console.log("SSE Stream execution turn completed.", err);
            this.currentEventSource.close();
            this.resetNodeStates();
        };
    }

    /**
     * Routes incoming JSON-RPC 2.0 frames to appropriate handler
     */
    routeRpcFrame(frame) {
        const { method, params } = frame;

        switch (method) {
            case "onAgentThought":
                this.handleThought(params.author, params.message);
                break;
            case "onAgentDelegation":
                this.handleDelegation(params.author, params.target, params.message);
                break;
            case "onToolCall":
                this.handleToolCall(params.author, params.tool, params.arguments);
                break;
            case "onUiComponentDelivery":
                this.handleUiDelivery(params.payload);
                break;
            default:
                console.warn(`Unhandled method: ${method}`);
        }
    }

    handleThought(author, message) {
        const terminal = document.getElementById(this.chatTerminalId);
        const bubble = document.createElement("div");
        bubble.className = "bubble-thought";
        bubble.innerHTML = `<i class="fa-solid fa-brain"></i> <div><strong>${author}:</strong> <p>${message}</p></div>`;
        terminal.appendChild(bubble);
        terminal.scrollTop = terminal.scrollHeight;

        // Update active sidebar glow
        if (this.agentNodes[author]) {
            this.setNodeActive(this.agentNodes[author]);
        }
    }

    handleDelegation(source, target, message) {
        const terminal = document.getElementById(this.chatTerminalId);
        const bubble = document.createElement("div");
        bubble.className = "bubble-delegation";
        bubble.innerHTML = `<i class="fa-solid fa-right-left"></i> <div><strong>Delegation (${source} ➔ ${target}):</strong> <p>${message}</p></div>`;
        terminal.appendChild(bubble);
        terminal.scrollTop = terminal.scrollHeight;

        // Predictive Handoff Glow on Sidebar & Live Topology Graph
        if (this.agentNodes[target]) {
            this.setNodeActivating(this.agentNodes[target]);
        }
        this.updateTopologyGraph(source, target, message);
    }

    handleToolCall(author, toolName, args) {
        const terminal = document.getElementById(this.chatTerminalId);
        const bubble = document.createElement("div");
        bubble.className = "bubble-tool";
        const argsJson = JSON.stringify(args);
        bubble.innerHTML = `<i class="fa-solid fa-gear"></i> <div><strong>${author} Invoked Tool [${toolName}]:</strong> <span>${argsJson}</span></div>`;
        terminal.appendChild(bubble);
        terminal.scrollTop = terminal.scrollHeight;
    }

    /**
     * DYNAMIC COMPONENT FACTORY: Renders JSON declarative layout schemas into DOM
     */
    handleUiDelivery(payload) {
        const dock = document.getElementById(this.dynamicDockId);
        dock.innerHTML = ''; // Clear previous dynamic widgets

        if (payload.type === "Tabs") {
            const tabsContainer = document.createElement("div");
            tabsContainer.className = "rendered-tabs-container";

            // Tab Navigation Bar
            const navBar = document.createElement("div");
            navBar.className = "tab-nav-bar";

            const contentContainer = document.createElement("div");
            contentContainer.className = "tab-content-container";

            payload.components.forEach((comp, idx) => {
                const btn = document.createElement("button");
                btn.className = `tab-btn ${idx === 0 ? 'active' : ''}`;
                btn.innerText = comp.title;
                btn.onclick = () => {
                    navBar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    contentContainer.querySelectorAll('.tab-card-content').forEach(c => c.style.display = 'none');
                    document.getElementById(`rendered-tab-card-${idx}`).style.display = 'flex';
                };
                navBar.appendChild(btn);

                // Build Card Component
                const card = document.createElement("div");
                card.id = `rendered-tab-card-${idx}`;
                card.className = "tab-card-content";
                card.style.display = idx === 0 ? 'flex' : 'none';

                let metricsHtml = '';
                if (comp.metrics) {
                    metricsHtml = `<div class="widget-metrics-row">` + 
                        comp.metrics.map(m => `
                            <div class="widget-metric-badge">
                                <span class="metric-label">${m.label}</span>
                                <span class="metric-val">${m.value}</span>
                            </div>
                        `).join('') + `</div>`;
                }

                let detailsHtml = '';
                if (comp.details) {
                    detailsHtml = `<table class="custom-table">
                        <thead><tr><th>SKU / Item</th><th>Plant</th><th>Risk Level</th><th>Mitigation</th></tr></thead>
                        <tbody>` + comp.details.map(d => `
                            <tr>
                                <td><strong>${d.sku}</strong></td>
                                <td>${d.plant}</td>
                                <td><span class="badge ${d.risk === 'Low' ? 'green' : 'orange'}">${d.risk}</span></td>
                                <td>${d.mitigation}</td>
                            </tr>
                        `).join('') + `</tbody></table>`;
                }

                card.innerHTML = `
                    <p class="tab-description">${comp.content}</p>
                    ${metricsHtml}
                    ${detailsHtml}
                `;
                contentContainer.appendChild(card);
            });

            tabsContainer.appendChild(navBar);
            tabsContainer.appendChild(contentContainer);
            dock.appendChild(tabsContainer);
        }
    }

    /**
     * Updates Active Mesh Topology Graph
     */
    updateTopologyGraph(source, target, message) {
        const container = document.getElementById(this.topologyContainerId);
        container.innerHTML = `
            <div class="active-mesh-topology-card">
                <div class="mesh-vector-path">
                    <span class="agent-node-tag">${source}</span>
                    <span class="vector-arrow"><i class="fa-solid fa-angles-right"></i> Delegation Handoff <i class="fa-solid fa-angles-right"></i></span>
                    <span class="agent-node-tag">${target}</span>
                </div>
                <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Context: ${message}</p>
            </div>
        `;
    }

    setNodeActive(nodeId) {
        document.querySelectorAll('.mesh-node').forEach(n => {
            n.classList.remove('activating');
            if (n.id !== 'node-orchestrator') n.classList.remove('active');
        });
        const el = document.getElementById(nodeId);
        if (el) el.classList.add('active');
    }

    setNodeActivating(nodeId) {
        const el = document.getElementById(nodeId);
        if (el) el.classList.add('activating');
    }

    resetNodeStates() {
        document.querySelectorAll('.mesh-node').forEach(n => {
            n.classList.remove('activating');
            if (n.id !== 'node-orchestrator') n.classList.remove('active');
        });
    }
}

// Global App Instance
let agentApp = null;

document.addEventListener('DOMContentLoaded', () => {
    agentApp = new TVSMultiAgentEngine();
});

// User Actions
let isVoiceRecording = false;
let recognition = null;

function toggleVoiceRecording() {
    const voiceBtn = document.getElementById('btn-voice-input');
    const input = document.getElementById('user-prompt-input');

    // Switch to Gemini Live API mode if not active
    if (agentApp && agentApp.apiMode !== 'live') {
        agentApp.setMode('live');
    }

    if (!isVoiceRecording) {
        isVoiceRecording = true;
        voiceBtn.classList.add('recording-active');
        input.placeholder = "Listening... Speak your prompt to Gemini Live API...";

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map(r => r[0].transcript)
                    .join('');
                input.value = transcript;
            };

            recognition.onend = () => {
                isVoiceRecording = false;
                voiceBtn.classList.remove('recording-active');
                const prompt = input.value.trim();
                if (prompt) {
                    input.value = '';
                    agentApp.establishGeminiLiveTurn(prompt, "voice");
                }
                input.placeholder = "Ask TVS Orchestrator or click mic for Gemini Live voice input...";
            };

            recognition.onerror = (err) => {
                console.warn("Speech recognition error:", err);
                isVoiceRecording = false;
                voiceBtn.classList.remove('recording-active');
                input.placeholder = "Ask TVS Orchestrator or click mic for Gemini Live voice input...";
            };

            recognition.start();
        } else {
            // Simulated voice input for environments without WebSpeech API
            setTimeout(() => {
                const defaultVoicePrompt = "Audit TVS Hosur EV battery line and dealer credit limits via voice input";
                input.value = defaultVoicePrompt;
                setTimeout(() => {
                    isVoiceRecording = false;
                    voiceBtn.classList.remove('recording-active');
                    input.value = '';
                    agentApp.establishGeminiLiveTurn(defaultVoicePrompt, "voice");
                    input.placeholder = "Ask TVS Orchestrator or click mic for Gemini Live voice input...";
                }, 1000);
            }, 500);
        }
    } else {
        isVoiceRecording = false;
        voiceBtn.classList.remove('recording-active');
        if (recognition) {
            recognition.stop();
        }
    }
}

function setStreamingMode(mode) {
    if (agentApp) {
        agentApp.setMode(mode);
    }
}

function submitUserPrompt() {
    const input = document.getElementById('user-prompt-input');
    const prompt = input.value.trim();
    if (!prompt) return;
    input.value = '';
    agentApp.processPrompt(prompt);
}

function handleKeyPress(e) {
    if (e.key === 'Enter') {
        submitUserPrompt();
    }
}

function executePresetPrompt(type) {
    let prompt = "";
    if (type === 'supply_chain') {
        prompt = "Audit Hosur & Mysuru plant component supply chain, ECU inventory, and tariff exposure";
    } else if (type === 'kyc') {
        prompt = "Run KYC and AML risk assessment across TVS 4,250 dealer network and highlight flagged accounts";
    } else if (type === 'autonomy') {
        prompt = "Simulate TVS process reimagination matrix and Level 1 to Level 3 autonomous agent roadmap";
    }
    document.getElementById('user-prompt-input').value = prompt;
    submitUserPrompt();
}

function switchMainTab(tabId) {
    // Update nav menu buttons
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    const activeNav = document.getElementById(`nav-${tabId}`);
    if (activeNav) activeNav.classList.add('active');

    // Update view panels
    document.querySelectorAll('.view-panel').forEach(panel => panel.classList.remove('active'));
    const activePanel = document.getElementById(`view-${tabId}`);
    if (activePanel) activePanel.classList.add('active');

    // Update Page Header Titles
    const titles = {
        'control-tower': ['Enterprise Control Tower & Live Agent Stream', 'Real-time Multi-Agent Telemetry, Supply Chain Optimization, and KYC Intelligence'],
        'supply-chain': ['TVS Supply Chain Intelligence', 'Hosur, Mysuru & Nalagarh Assembly Plant Telemetry & Global Risk Scanner'],
        'kyc-dealers': ['TVS KYC & Dealer Network 360', 'Automated Dealer Credit Underwriting & AML Compliance Dashboard'],
        'reimagination': ['Reimagined Process Matrix', 'Transforming Legacy Manual Processes into Self-Healing Multi-Agent Pipelines'],
        'autonomy': ['Path to Autonomous Agents Roadmap', 'Level 1 Assistive Copilots -> Level 2 Semi-Autonomous -> Level 3 Autonomous Mesh'],
        'npd': ['TVS New Product Development (NPD) Studio', 'Strategy & Ideation, Concept Screening, Business Analysis, Prototyping, and Commercial Launch Scope']
    };

    if (titles[tabId]) {
        document.getElementById('page-title').innerText = titles[tabId][0];
        document.getElementById('page-subtitle').innerText = titles[tabId][1];
    }
}

function triggerGraphVisualization() {
    executePresetPrompt('supply_chain');
}
