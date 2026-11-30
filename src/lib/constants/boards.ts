export const requestTypeConfig = {
  feature_request: {
    label: "Feature Request",
    color: "bg-blue-100 text-blue-700",
  },
  suggestion: {
    label: "Suggestion",
    color: "bg-green-100 text-green-700",
  },
  improvement: {
    label: "Improvement",
    color: "bg-orange-100 text-orange-700",
  },
} as const;

export const requestStatusConfig = {
  open: {
    label: "Open",
    color: "bg-gray-100 text-gray-700",
  },
  planned: {
    label: "Planned",
    color: "bg-blue-100 text-blue-700",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-yellow-100 text-yellow-700",
  },
  done: {
    label: "Done",
    color: "bg-green-100 text-green-700",
  },
} as const;