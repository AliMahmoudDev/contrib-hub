import { useState, useCallback } from "react";
import { Check, Copy } from "lucide-react";

interface CopyIssueTitleProps {
  title: string;
  issueNumber: number;
  className?: string;
}

export function CopyIssueTitle({ title, issueNumber, className = "" }: CopyIssueTitleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const text = `#${issueNumber} ${title}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [title, issueNumber]);

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
        copied
          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
          : "text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-800"
      } ${className}`}
      aria-label={copied ? "Copied!" : "Copy issue title"}
      title={copied ? "Copied!" : "Copy issue title"}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}
