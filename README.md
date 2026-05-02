# SyncAI: Autonomous Workspace Flow

This document outlines the workflow and architecture of the SyncAI platform, specifically detailing the Autonomous Agent task flow and the Cloud Run deployment architecture.

## 1. Autonomous AI Agent Workflow

This flow demonstrates what happens when the user interacts with the **Auto-Assign Tasks** feature. The system simulates an AI agent taking a task from the backlog, analyzing it, and moving it to the review stage.

```mermaid
sequenceDiagram
    actor User
    participant UI as SyncAI Dashboard (React)
    participant State as Application State
    participant Agent as Autonomous Agent Engine

    User->>UI: Clicks "Auto-Assign Tasks"
    UI->>State: Fetch tasks in "Backlog"
    
    alt No Tasks in Backlog
        State-->>UI: Return empty list
        UI-->>User: Display "No tasks to process"
    else Tasks Available
        State-->>UI: Return task list
        UI->>Agent: Trigger processing on Top Task
        Agent->>State: Update Agent Status to "Processing"
        Agent->>UI: Highlight Agent Panel (Glowing Pulse)
        
        Note over Agent,State: Phase 1: Task Assignment
        Agent->>State: Move Task from 'Backlog' to 'AI Processing'
        Agent->>UI: Append log: "Agent picked up task"
        
        Note over Agent,State: Phase 2: Analysis & Generation
        Agent-->>Agent: Simulate 2-second deep analysis
        Agent->>UI: Append log: "Analyzing requirements..."
        Agent-->>Agent: Simulate 2-second code generation
        Agent->>UI: Append log: "Generating draft solution..."
        
        Note over Agent,State: Phase 3: Completion
        Agent->>State: Move Task from 'AI Processing' to 'Human Review'
        Agent->>UI: Append log: "Done! Moved to Review."
        Agent->>State: Update Agent Status to "Idle"
    end
```

## 2. CI/CD Deployment Architecture

This diagram shows how the Next.js application is built and deployed seamlessly from GitHub to Google Cloud Run, bypassing local environment restrictions.

```mermaid
graph TD
    A[Developer Local Machine] -->|Git Push| B(GitHub Repository)
    B -->|Webhook Trigger| C{Google Cloud Build}
    
    subgraph Cloud Build Environment
        C -->|1. Reads Dockerfile| D[Node.js 18 Container]
        D -->|2. npm install| E[Install Dependencies]
        E -->|3. next build| F[Generate Standalone App]
    end
    
    F -->|Deploy Image| G((Google Cloud Run))
    G -.->|Scales Automatically| H[Public SyncAI URL]
```

## 3. UI Column State Machine

How a task travels through the Kanban board during its lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Backlog : Task Created
    Backlog --> AI_Processing : Auto-Assign Clicked
    Backlog --> In_Progress : Manual Drag
    In_Progress --> Human_Review : Manual Drag
    AI_Processing --> Human_Review : AI Completes Draft
    Human_Review --> Done : Approved by Admin
    Human_Review --> In_Progress : Needs Revisions
    Done --> [*]
```
