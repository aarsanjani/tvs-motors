"""
SYSTEM PATTERN: ISOLATED INTEGRATION & SCHEMA COMPLIANCE UNIT VALIDATION
Ensures TVS Motors multi-agent trace event emitters consistently map properties
to structural JSON-RPC specifications and dynamic UI rendering models.
"""

import json
import pytest
from backend.app import app

@pytest.fixture
def test_client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_session_endpoint(test_client):
    """Verifies that the session manager returns active session state."""
    response = test_client.get('/api/session')
    assert response.status_code == 200
    data = response.get_json()
    assert "session_id" in data
    assert data["lifecycle_state"] == "ACTIVE"

def test_stream_endpoint_schema_compliance(test_client):
    """Verifies that the streaming pipeline returns compliant SSE header and valid JSON-RPC 2.0 frames."""
    payload = {
        "prompt": "Evaluate TVS Motors supply chain disruption and KYC risk for dealer network",
        "session_id": "test-session-001"
    }
    response = test_client.post('/api/chat/stream', json=payload)
    assert response.status_code == 200
    assert "text/event-stream" in response.headers['Content-Type']

    raw_text = response.get_data(as_text=True)
    lines = [line.strip() for line in raw_text.split('\n') if line.startswith("data:")]
    assert len(lines) > 0, "SSE response contained no data frames"

    methods_found = set()
    for line in lines:
        json_str = line.replace("data:", "").strip()
        rpc_frame = json.loads(json_str)
        assert rpc_frame["jsonrpc"] == "2.0"
        assert "method" in rpc_frame
        assert "params" in rpc_frame
        methods_found.add(rpc_frame["method"])

    # Ensure key multi-agent lifecycle methods were emitted
    assert "onAgentThought" in methods_found
    assert "onAgentDelegation" in methods_found
    assert "onUiComponentDelivery" in methods_found

def test_tvs_dashboard_metrics_endpoint(test_client):
    """Verifies TVS Motors Supply Chain & KYC dashboard telemetry endpoint."""
    response = test_client.get('/api/dashboard/metrics')
    assert response.status_code == 200
    data = response.get_json()
    assert "supply_chain" in data
    assert "kyc_dealers" in data
    assert "process_reimagination" in data
    assert "autonomous_roadmap" in data

    # Verify supply chain fields
    assert data["supply_chain"]["global_risk_index"] is not None
    assert "hosur_plant_status" in data["supply_chain"]
    
    # Verify KYC dealer fields
    assert "total_dealers_onboarded" in data["kyc_dealers"]
    assert "high_risk_flagged" in data["kyc_dealers"]

    # Verify Intent-Based Business Recomposition fields
    assert "intent_clusters" in data["process_reimagination"]
    assert len(data["process_reimagination"]["intent_clusters"]) >= 3

def test_gemini_live_api_endpoint(test_client):
    """Verifies Gemini Live API multi-turn chat endpoint."""
    payload = {
        "prompt": "Hello TVS Lead Orchestrator, initialize multi-turn session",
        "session_id": "live-test-001",
        "mode": "gemini_live"
    }
    response = test_client.post('/api/chat/live', json=payload)
    assert response.status_code == 200
    data = response.get_json()
    assert "session_id" in data
    assert data["mode"] == "gemini_live"
    assert "live_stream_status" in data
    assert "response_text" in data

def test_gemini_live_voice_input(test_client):
    """Verifies voice input processing in Gemini Live API endpoint."""
    payload = {
        "prompt": "Evaluate Hosur EV battery line disruption via voice input",
        "session_id": "voice-test-001",
        "mode": "gemini_live",
        "input_type": "voice"
    }
    response = test_client.post('/api/chat/live', json=payload)
    assert response.status_code == 200
    data = response.get_json()
    assert data["input_type"] == "voice"
    assert data["audio_stream_ready"] is True
    assert "voice_telemetry" in data

def test_npd_template_endpoint(test_client):
    """Verifies TVS Motors New Product Development (NPD) template endpoint."""
    response = test_client.get('/api/npd/template')
    assert response.status_code == 200
    data = response.get_json()
    assert "product_name" in data
    assert "sections" in data
    assert "strategy_ideation" in data["sections"]
    assert "screening_concept_testing" in data["sections"]
    assert "business_analysis" in data["sections"]
    assert "prototyping_design" in data["sections"]
    assert "test_marketing_launch" in data["sections"]
