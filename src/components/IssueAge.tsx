interface IssueAgeProps {
  createdAt: string;
  updatedAt?: string;
  className?: string;
}

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `opened ${diffMins}m ago`;
  if (diffHours < 24) return `opened ${diffHours}h ago`;
  if (diffDays === 1) return "opened 1 day ago";
  if (diffDays < 7) return `opened ${diffDays} days ago`;
  if (diffWeeks === 1) return "opened 1 week ago";
  if (diffWeeks < 4) return `opened ${diffWeeks} weeks ago`;
  if (diffMonths === 1) return "opened 1 month ago";
  return `opened ${diffMonths} months ago`;
}

export function IssueAge({ createdAt, updatedAt, className = "" }: IssueAgeProps) {
  const opened = getRelativeTime(createdAt);
  const wasUpdated = updatedAt && updatedAt !== createdAt;

  return (
    <div className={`flex flex-col text-xs ${className}`}>
      <span className="text-gray-500 dark:text-gray-400">{opened}</span>
      {wasUpdated && (
        <span className="text-gray-400 dark:text-gray-500">
          updated {getRelativeTime(updatedAt!)}
        </span>
      )}
    </div>
  );
}
