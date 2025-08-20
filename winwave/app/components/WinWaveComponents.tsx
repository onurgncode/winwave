"use client";

import { type ReactNode, useState, useEffect } from "react";

// WinWave Contract ABI for real betting system (will be used later)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const WINWAVE_ABI = [
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_question",
        "type": "string"
      },
      {
        "internalType": "string[]",
        "name": "_options",
        "type": "string[]"
      },
      {
        "internalType": "uint256",
        "name": "_endTime",
        "type": "uint256"
      }
    ],
    "name": "createPoll",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_pollId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_optionIndex",
        "type": "uint256"
      }
    ],
    "name": "placeBet",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_pollId",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "_winningOption",
        "type": "uint256"
      }
    ],
    "name": "resolvePoll",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_pollId",
        "type": "uint256"
      }
    ],
    "name": "claimWinnings",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalPolls",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "_pollId",
        "type": "uint256"
      }
    ],
    "name": "getPoll",
    "outputs": [
      {
        "components": [
          {
            "internalType": "string",
            "name": "question",
            "type": "string"
          },
          {
            "internalType": "string[]",
            "name": "options",
            "type": "string[]"
          },
          {
            "internalType": "uint256",
            "name": "endTime",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "minBet",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "totalBets",
            "type": "uint256"
          },
          {
            "internalType": "uint256",
            "name": "totalPool",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isActive",
            "type": "bool"
          },
          {
            "internalType": "bool",
            "name": "isResolved",
            "type": "bool"
          }
        ],
        "internalType": "struct WinWave.Poll",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// Hardhat test kontrat adresi (sonra Base Mainnet adresi ile değiştirilecek)
const DEMO_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// Demo anket verileri
const DEMO_POLLS = [
  {
    id: 1,
    question: "Who will win the Fenerbahçe vs Galatasaray match?",
    options: ["Fenerbahçe", "Galatasaray", "Draw"],
    endTime: Date.now() + 24 * 60 * 60 * 1000,
    totalBets: 15,
    totalPool: "0.045 ETH",
    isActive: true,
    isResolved: false
  },
  {
    id: 2,
    question: "What will be the most popular hashtag on X this week?",
    options: ["#AI", "#Web3", "#MemeCoin", "#Ethereum"],
    endTime: Date.now() + 48 * 60 * 60 * 1000,
    totalBets: 8,
    totalPool: "0.024 ETH",
    isActive: true,
    isResolved: false
  },
  {
    id: 3,
    question: "How much will Bitcoin increase this month?",
    options: ["0-10%", "10-20%", "20-30%", "30%+", "Decrease"],
    endTime: Date.now() + 72 * 60 * 60 * 1000,
    totalBets: 23,
    totalPool: "0.069 ETH",
    isActive: true,
    isResolved: false
  }
];

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  icon?: ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled = false,
  type = "button",
  icon,
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0052FF] disabled:opacity-50 disabled:pointer-events-none";

  const variantClasses = {
    primary:
      "bg-[var(--app-accent)] hover:bg-[var(--app-accent-hover)] text-[var(--app-background)]",
    secondary:
      "bg-[var(--app-gray)] hover:bg-[var(--app-gray-dark)] text-[var(--app-foreground)]",
    outline:
      "border border-[var(--app-accent)] hover:bg-[var(--app-accent-light)] text-[var(--app-accent)]",
    ghost:
      "hover:bg-[var(--app-accent-light)] text-[var(--app-foreground-muted)]",
  };

  const sizeClasses = {
    sm: "text-xs px-2.5 py-1.5 rounded-md",
    md: "text-sm px-4 py-2 rounded-lg",
    lg: "text-base px-6 py-3 rounded-lg",
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="flex items-center mr-2">{icon}</span>}
      {children}
    </button>
  );
}

type CardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({
  title,
  children,
  className = "",
  onClick,
}: CardProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`bg-[var(--app-card-bg)] backdrop-blur-md rounded-xl shadow-lg border border-[var(--app-card-border)] overflow-hidden transition-all hover:shadow-xl ${className} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? "button" : undefined}
    >
      {title && (
        <div className="px-6 py-4 border-b border-[var(--app-card-border)]">
          <h3 className="text-lg font-semibold text-[var(--app-foreground)]">{title}</h3>
        </div>
      )}
      <div className="px-6 py-4">{children}</div>
    </div>
  );
}

type IconProps = {
  name: "heart" | "star" | "check" | "plus" | "arrow-right" | "trophy" | "chart" | "clock" | "home" | "menu" | "close" | "search" | "user" | "wallet" | "settings" | "info" | "help" | "share" | "link" | "external";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Icon({ name, size = "md", className = "" }: IconProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const icons = {
    heart: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    star: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    check: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    plus: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
    "arrow-right": (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="12 5 19 12 12 19" />
      </svg>
    ),
    trophy: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.34" />
        <path d="M12 14.66V17c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.34" />
        <path d="M8 14.66V17c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.34" />
        <path d="M16 14.66V17c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2.34" />
        <path d="M12 2v8" />
      </svg>
    ),
    chart: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
      </svg>
    ),
    clock: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" />
      </svg>
    ),
    home: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    menu: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    ),
    close: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    search: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
    ),
    user: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    wallet: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
        <path d="M16 12a2 2 0 0 0-2 2v2h4v-2a2 2 0 0 0-2-2z" />
      </svg>
    ),
    settings: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
    info: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
    help: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    share: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
      </svg>
    ),
    link: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
    external: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    ),
  };

  return (
    <span className={`${sizeClasses[size]} ${className}`}>
      {icons[name]}
    </span>
  );
}

// Anket oluşturma bileşeni
export function CreatePoll() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState(24);
  const [isCreating, setIsCreating] = useState(false);

  const addOption = () => {
    if (options.length < 10) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreatePoll = async () => {
    if (!isValid) return;
    
    setIsCreating(true);
    // TODO: Gerçek kontrat çağrısı eklenecek
    await new Promise(resolve => setTimeout(resolve, 2000)); // Demo delay
    setIsCreating(false);
    
         // Form&apos;u temizle
    setQuestion("");
    setOptions(["", ""]);
    setDuration(24);
  };

  const isValid = question.trim() && options.every(opt => opt.trim()) && duration >= 1;

  return (
    <Card title="🎯 Create New Poll">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--app-foreground-muted)] mb-2">
            Poll Question
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Who will win the Fenerbahçe vs Galatasaray match?"
            className="w-full px-3 py-2 border border-[var(--app-card-border)] rounded-lg bg-[var(--app-background)] text-[var(--app-foreground)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--app-foreground-muted)] mb-2">
            Options ({options.length}/10)
          </label>
                      {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="flex-1 px-3 py-2 border border-[var(--app-card-border)] rounded-lg bg-[var(--app-background)] text-[var(--app-foreground)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(index)}
                    className="px-2 py-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {options.length < 10 && (
              <Button onClick={addOption} variant="outline" size="sm">
                <Icon name="plus" size="sm" />
                Add Option
              </Button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--app-foreground-muted)] mb-2">
              Duration (Hours)
            </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            min="1"
            max="168"
            className="w-full px-3 py-2 border border-[var(--app-card-border)] rounded-lg bg-[var(--app-background)] text-[var(--app-foreground)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
          />
        </div>

                  <div className="flex space-x-3">
            <Button 
              onClick={() => window.history.back()} 
              variant="outline" 
              className="flex-1"
              disabled={isCreating}
            >
              <Icon name="arrow-right" size="sm" />
              Go Back
            </Button>
            <Button 
              disabled={!isValid || isCreating} 
              className="flex-1"
              onClick={handleCreatePoll}
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </>
              ) : (
                <>
                  <Icon name="plus" size="sm" />
                  Create Poll
                </>
              )}
            </Button>
          </div>

          {isCreating && (
            <div className="text-center py-4">
              <div className="text-sm text-[var(--app-foreground-muted)]">
                🚀 Poll is being uploaded to blockchain...
              </div>
            </div>
          )}
      </div>
    </Card>
  );
}

// Anket listesi bileşeni
export function PollList({ onPollSelect }: { onPollSelect?: (poll: {
  id: number;
  question: string;
  options: string[];
  endTime: number;
  totalBets: number;
  totalPool: string;
  isActive: boolean;
  isResolved: boolean;
}) => void }) {
  const [polls, setPolls] = useState<Array<{
    id: number;
    question: string;
    options: string[];
    endTime: number;
    totalBets: number;
    totalPool: string;
    isActive: boolean;
    isResolved: boolean;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo anketler
    setPolls(DEMO_POLLS);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <Card title="📊 Active Polls">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0052FF] mx-auto"></div>
          <p className="mt-2 text-[var(--app-foreground-muted)]">Loading polls...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="📊 Active Polls">
      <div className="space-y-4">
        {polls.map((poll) => (
          <div 
            key={poll.id} 
            className="border border-[var(--app-card-border)] rounded-lg p-4 cursor-pointer hover:bg-[var(--app-gray)] transition-colors"
            onClick={() => onPollSelect?.(poll)}
          >
            <h4 className="font-medium text-[var(--app-foreground)] mb-2">{poll.question}</h4>
            <div className="space-y-2 mb-3">
              {poll.options.map((option: string, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-[var(--app-foreground-muted)]">{option}</span>
                  <Button variant="outline" size="sm">
                    Place Bet
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-sm text-[var(--app-foreground-muted)]">
              <span>💰 {poll.totalPool}</span>
              <span>👥 {poll.totalBets} participants</span>
              <span>⏰ {Math.ceil((poll.endTime - Date.now()) / (1000 * 60 * 60))}h left</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// Ana WinWave bileşeni
export function WinWaveApp({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedPoll, setSelectedPoll] = useState<{
    id: number;
    question: string;
    options: string[];
    endTime: number;
    totalBets: number;
    totalPool: string;
    isActive: boolean;
    isResolved: boolean;
  } | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [betAmount, setBetAmount] = useState("0.001");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isPlacingBet, setIsPlacingBet] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [userBets, setUserBets] = useState<{[key: number]: {option: number, amount: string}}>({});

  return (
    <div className="space-y-6 animate-fade-in">
      <Card title="🎮 WinWave - Prediction Game">
        <p className="text-[var(--app-foreground-muted)] mb-4">
          A prediction game running on the Base ecosystem. Participate in polls, make predictions, and win!
        </p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-[var(--app-gray)] rounded-lg">
            <div className="text-2xl font-bold text-[#0052FF]">0.001</div>
            <div className="text-xs text-[var(--app-foreground-muted)]">Min Bet (ETH)</div>
          </div>
          <div className="text-center p-3 bg-[var(--app-gray)] rounded-lg">
            <div className="text-2xl font-bold text-[#0052FF]">%5</div>
            <div className="text-xs text-[var(--app-foreground-muted)]">Platform Fee</div>
          </div>
        </div>
        <Button
          onClick={() => setActiveTab("create")}
          icon={<Icon name="plus" size="sm" />}
        >
          Create New Poll
        </Button>
      </Card>

      <PollList onPollSelect={(poll) => {
        setSelectedPoll(poll);
        setActiveTab("betting");
      }} />

      <Card title="🏆 Leaderboard">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold">1</div>
              <div>
                <div className="font-semibold text-[var(--app-foreground)]">0x1234...5678</div>
                <div className="text-sm text-[var(--app-foreground-muted)]">15 wins • 0.045 ETH</div>
              </div>
            </div>
            <Icon name="trophy" size="lg" className="text-yellow-500" />
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white font-bold">2</div>
              <div>
                <div className="font-semibold text-[var(--app-foreground)]">0x8765...4321</div>
                <div className="text-sm text-[var(--app-foreground-muted)]">12 wins • 0.032 ETH</div>
              </div>
            </div>
            <Icon name="star" size="lg" className="text-gray-500" />
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-100 to-orange-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">3</div>
              <div>
                <div className="font-semibold text-[var(--app-foreground)]">0x9876...5432</div>
                <div className="text-sm text-[var(--app-foreground-muted)]">8 wins • 0.021 ETH</div>
              </div>
            </div>
            <Icon name="star" size="lg" className="text-orange-500" />
          </div>
        </div>
      </Card>

      <Card title="📈 Statistics">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg">
            <Icon name="chart" size="lg" className="mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-[#0052FF]">3</div>
            <div className="text-sm text-[var(--app-foreground-muted)]">Active Polls</div>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-green-100 to-green-200 rounded-lg">
            <Icon name="user" size="lg" className="mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-[#0052FF]">46</div>
            <div className="text-sm text-[var(--app-foreground-muted)]">Total Participants</div>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg">
            <Icon name="wallet" size="lg" className="mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-[#0052FF]">0.138</div>
            <div className="text-sm text-[var(--app-foreground-muted)]">Total Pool (ETH)</div>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-pink-100 to-pink-200 rounded-lg">
            <Icon name="clock" size="lg" className="mx-auto mb-2 text-pink-500" />
            <div className="text-2xl font-bold text-[#0052FF]">24h</div>
            <div className="text-sm text-[var(--app-foreground-muted)]">Avg Duration</div>
          </div>
        </div>
      </Card>

            <Card title="🔗 Contract Information">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--app-foreground-muted)]">Contract Address:</span>
            <span className="font-mono text-[var(--app-foreground)]">{DEMO_CONTRACT_ADDRESS}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--app-foreground-muted)]">Game Account:</span>
            <span className="font-mono text-[var(--app-foreground)]">0xda4eb33770198f0beD46A222BCFc8345b28CC2a0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--app-foreground-muted)]">Chain:</span>
            <span className="text-[var(--app-foreground)]">Base Sepolia (Testnet)</span>
          </div>
          <div className="text-center pt-2">
            <p className="text-xs text-[var(--app-foreground-muted)]">
              ✅ Contract deployed on Hardhat test network!
            </p>
            <p className="text-xs text-[var(--app-foreground-muted)] mt-1">
              🚀 Next step: Deploy to Base Sepolia
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Betting bileşeni
export function BettingInterface({ 
  poll, 
  onBack, 
  onBetPlaced 
}: { 
  poll: {
    id: number;
    question: string;
    options: string[];
    endTime: number;
    totalBets: number;
    totalPool: string;
    isActive: boolean;
    isResolved: boolean;
  }; 
  onBack: () => void; 
  onBetPlaced: (pollId: number, option: number, amount: string) => void;
}) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [betAmount, setBetAmount] = useState("0.001");
  const [isPlacingBet, setIsPlacingBet] = useState(false);

  const handlePlaceBet = async () => {
    if (selectedOption === null || !betAmount) return;
    
    setIsPlacingBet(true);
    // TODO: Gerçek kontrat çağrısı eklenecek
    await new Promise(resolve => setTimeout(resolve, 2000)); // Demo delay
    
    onBetPlaced(poll.id, selectedOption, betAmount);
    setIsPlacingBet(false);
  };

  const isValid = selectedOption !== null && parseFloat(betAmount) >= 0.001;

  return (
    <Card title={`🎯 Place Bet: ${poll.question}`}>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-[var(--app-foreground)] mb-3">Select Your Prediction:</h3>
          <div className="space-y-3">
            {poll.options.map((option: string, index: number) => (
              <div
                key={index}
                className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedOption === index
                    ? 'border-[#0052FF] bg-[#0052FF] bg-opacity-10'
                    : 'border-[var(--app-card-border)] hover:border-[#0052FF] hover:border-opacity-50'
                }`}
                onClick={() => setSelectedOption(index)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--app-foreground)]">{option}</span>
                  {selectedOption === index && (
                    <Icon name="check" size="sm" className="text-[#0052FF]" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--app-foreground-muted)] mb-2">
            Bet Amount (ETH)
          </label>
          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            min="0.001"
            step="0.001"
            placeholder="0.001"
            className="w-full px-3 py-2 border border-[var(--app-card-border)] rounded-lg bg-[var(--app-background)] text-[var(--app-foreground)] focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
          />
          <p className="text-xs text-[var(--app-foreground-muted)] mt-1">
            Minimum bet: 0.001 ETH
          </p>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
          <h4 className="font-semibold text-[var(--app-foreground)] mb-2">💰 Potential Winnings</h4>
          <div className="text-2xl font-bold text-[#0052FF]">
            {selectedOption !== null && parseFloat(betAmount) > 0
              ? `${(parseFloat(betAmount) * 1.8).toFixed(3)} ETH`
              : "0.000 ETH"
            }
          </div>
          <p className="text-sm text-[var(--app-foreground-muted)]">
            Based on current pool distribution (estimated)
          </p>
        </div>

        <div className="flex space-x-3">
          <Button 
            onClick={onBack} 
            variant="outline" 
            className="flex-1"
            disabled={isPlacingBet}
          >
            <Icon name="arrow-right" size="sm" />
            Go Back
          </Button>
          <Button 
            disabled={!isValid || isPlacingBet} 
            className="flex-1"
            onClick={handlePlaceBet}
          >
            {isPlacingBet ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Placing Bet...
              </>
            ) : (
              <>
                <Icon name="wallet" size="sm" />
                Place Bet
              </>
            )}
          </Button>
        </div>

        {isPlacingBet && (
          <div className="text-center py-4">
            <div className="text-sm text-[var(--app-foreground-muted)]">
              🚀 Bet is being processed on blockchain...
            </div>
          </div>
        )}
      </div>
    </Card>
  );
} 