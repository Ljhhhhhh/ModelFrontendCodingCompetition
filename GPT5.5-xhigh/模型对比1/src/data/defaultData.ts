import type { CommandCenterData } from "../types";

export const defaultData: CommandCenterData = {
  version: 1,
  project: {
    id: "project-ai-command",
    name: "AI Project Command Center",
    mission: "Coordinate AI-assisted product, research, and operations work in one live command surface.",
    owner: "Studio Ops",
    horizon: "Q2 Launch",
    updatedAt: "2026-04-29T09:00:00.000Z"
  },
  members: [
    { id: "member-1", name: "Mira Chen", role: "AI Product Lead", color: "#7dd3fc" },
    { id: "member-2", name: "Dev Patel", role: "Full-stack Engineer", color: "#c4b5fd" },
    { id: "member-3", name: "Noah Kim", role: "Growth Ops", color: "#f9a8d4" },
    { id: "member-4", name: "Elena Ruiz", role: "Design Systems", color: "#86efac" }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Agent workflow orchestration",
      description: "Design agent handoff rules for automation-heavy project intake and review.",
      status: "In Progress",
      priority: "High",
      assigneeId: "member-1",
      tags: ["automation", "agent"],
      dueDate: "2026-05-03",
      estimateHours: 18,
      progress: 62,
      riskLevel: "At Risk",
      createdAt: "2026-04-15T09:00:00.000Z",
      updatedAt: "2026-04-28T16:30:00.000Z"
    },
    {
      id: "task-2",
      title: "Prompt library taxonomy",
      description: "Normalize prompt templates, ownership, versioning, and approval metadata.",
      status: "Review",
      priority: "Medium",
      assigneeId: "member-4",
      tags: ["content", "governance"],
      dueDate: "2026-05-01",
      estimateHours: 10,
      progress: 82,
      riskLevel: "Normal",
      createdAt: "2026-04-17T10:15:00.000Z",
      updatedAt: "2026-04-28T12:45:00.000Z"
    },
    {
      id: "task-3",
      title: "Model cost anomaly monitor",
      description: "Surface unusual spend spikes across experiments and production workflows.",
      status: "Todo",
      priority: "Urgent",
      assigneeId: "member-2",
      tags: ["analytics", "cost"],
      dueDate: "2026-04-30",
      estimateHours: 14,
      progress: 15,
      riskLevel: "Blocked",
      createdAt: "2026-04-21T08:00:00.000Z",
      updatedAt: "2026-04-27T18:00:00.000Z"
    },
    {
      id: "task-4",
      title: "Human review SLA dashboard",
      description: "Track review queues for sensitive outputs and launch approvals.",
      status: "In Progress",
      priority: "High",
      assigneeId: "member-3",
      tags: ["review", "ops"],
      dueDate: "2026-05-06",
      estimateHours: 12,
      progress: 48,
      riskLevel: "Normal",
      createdAt: "2026-04-18T13:30:00.000Z",
      updatedAt: "2026-04-28T11:05:00.000Z"
    },
    {
      id: "task-5",
      title: "Knowledge base cleanup run",
      description: "Archive stale AI references and mark documents that need expert refresh.",
      status: "Backlog",
      priority: "Low",
      assigneeId: "member-3",
      tags: ["knowledge", "maintenance"],
      dueDate: "2026-05-12",
      estimateHours: 8,
      progress: 0,
      riskLevel: "Normal",
      createdAt: "2026-04-22T09:45:00.000Z",
      updatedAt: "2026-04-22T09:45:00.000Z"
    },
    {
      id: "task-6",
      title: "Evaluation rubric calibration",
      description: "Compare model outputs against quality, latency, cost, and policy fit.",
      status: "Done",
      priority: "High",
      assigneeId: "member-1",
      tags: ["evaluation", "quality"],
      dueDate: "2026-04-27",
      estimateHours: 16,
      progress: 100,
      riskLevel: "Normal",
      createdAt: "2026-04-12T10:00:00.000Z",
      updatedAt: "2026-04-26T17:20:00.000Z"
    },
    {
      id: "task-7",
      title: "Creative asset generation pipeline",
      description: "Batch-generate campaign asset variants with approval checks and metadata.",
      status: "Todo",
      priority: "Medium",
      assigneeId: "member-4",
      tags: ["creative", "automation"],
      dueDate: "2026-05-08",
      estimateHours: 20,
      progress: 22,
      riskLevel: "At Risk",
      createdAt: "2026-04-20T15:10:00.000Z",
      updatedAt: "2026-04-27T09:30:00.000Z"
    },
    {
      id: "task-8",
      title: "Release readiness narrative",
      description: "Prepare executive summary, known risks, and rollout checkpoint notes.",
      status: "Review",
      priority: "Medium",
      assigneeId: "member-1",
      tags: ["launch", "reporting"],
      dueDate: "2026-05-02",
      estimateHours: 6,
      progress: 76,
      riskLevel: "Normal",
      createdAt: "2026-04-23T11:40:00.000Z",
      updatedAt: "2026-04-28T14:00:00.000Z"
    }
  ],
  logs: [
    {
      id: "log-1",
      type: "restore",
      description: "Loaded default command center data.",
      timestamp: "2026-04-29T09:00:00.000Z"
    },
    {
      id: "log-2",
      type: "status",
      description: "Moved evaluation rubric calibration to Done.",
      timestamp: "2026-04-26T17:20:00.000Z",
      taskTitle: "Evaluation rubric calibration"
    },
    {
      id: "log-3",
      type: "update",
      description: "Updated risk signal for model cost anomaly monitor.",
      timestamp: "2026-04-27T18:00:00.000Z",
      taskTitle: "Model cost anomaly monitor"
    }
  ]
};
