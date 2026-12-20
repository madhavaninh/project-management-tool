
export const projects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Redesign the company website",
    progress: 75,
    color: "violet",
    members: ["M", "A", "R"],
    tasks: 12
  },
  {
    id: 2,
    name: "Mobile Application",
    description: "Build a new mobile application",
    progress: 45,
    color: "blue",
    members: ["M", "S", "K"],
    tasks: 18
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Plan marketing strategies",
    progress: 90,
    color: "emerald",
    members: ["A", "R"],
    tasks: 8
  }
];

export const tasks = [
  {
    id: 1,
    title: "Design dashboard UI",
    project: "Website Redesign",
    priority: "High",
    status: "todo",
    assignee: "M"
  },
  {
    id: 2,
    title: "Create login page",
    project: "Website Redesign",
    priority: "Medium",
    status: "progress",
    assignee: "A"
  },
  {
    id: 3,
    title: "Build API integration",
    project: "Mobile Application",
    priority: "High",
    status: "progress",
    assignee: "R"
  },
  {
    id: 4,
    title: "Prepare project report",
    project: "Marketing Campaign",
    priority: "Low",
    status: "done",
    assignee: "S"
  },
  {
    id: 5,
    title: "Review application design",
    project: "Mobile Application",
    priority: "Medium",
    status: "todo",
    assignee: "K"
  },
  {
    id: 6,
    title: "Complete landing page",
    project: "Website Redesign",
    priority: "High",
    status: "done",
    assignee: "M"
  }
];
