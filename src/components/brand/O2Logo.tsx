import React from "react";

interface O2LogoProps {
  theme?: "light" | "dark";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Custom SVG emblem echoing the official O2Health identity:
 * architectural house frame, protective corner shield, inner circular chamber,
 * 4-pane home window, and flowing breath/leaf wave.
 */
export function O2Logo({
  theme = "light",
  showWordmark = true,
  className = "",
}: O2LogoProps) {
  const primaryStroke = theme === "light" ? "#E8F6F3" : "#173B4D";
  const accentColor = "#42BF45";
  const wordColor = theme === "light" ? "#F6F7F9" : "#173B4D";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="36"
        height="34"
        viewBox="0 0 64 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer architectural roofline & open perimeter */}
        <path
          d="M11 33V20.5L31.5 6.5L52 20.5V31.5"
          stroke={primaryStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Protective shield crest at top-right */}
        <path
          d="M52.5 7.5L58.5 10V15.8C58.5 20.1 55.9 23.3 52.5 24.8C49.1 23.3 46.5 20.1 46.5 15.8V10L52.5 7.5Z"
          fill={accentColor}
        />
        {/* Inner ambient ring opening into breath wave */}
        <path
          d="M46.5 31.5C46.5 23.2 39.8 16.5 31.5 16.5C23.2 16.5 16.5 23.2 16.5 31.5C16.5 39.8 23.2 46.5 31.5 46.5C38.6 46.5 44.8 41.8 48.2 36.2"
          stroke={primaryStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Four-pane architectural window */}
        <rect x="25.5" y="23.5" width="4.8" height="4.8" rx="0.8" fill={accentColor} />
        <rect x="32.2" y="23.5" width="4.8" height="4.8" rx="0.8" fill={accentColor} />
        <rect x="25.5" y="30.2" width="4.8" height="4.8" rx="0.8" fill={accentColor} />
        <rect x="32.2" y="30.2" width="4.8" height="4.8" rx="0.8" fill={accentColor} />
        {/* Breath wave & organic leaf */}
        <path
          d="M21 38.5C25.5 44.2 34.8 44.5 42.5 39.8C47.5 36.8 53 36.8 58 39.6C51.6 39.2 46.5 41.6 41.2 44.6C33.5 48.8 24.8 46.2 21 38.5Z"
          fill={accentColor}
        />
        <path
          d="M23.5 45.2C30.2 50.8 40.2 50.6 47.6 45.2C51.8 42.2 56.2 41.8 59.8 43.2"
          stroke={primaryStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <span
          className="font-display-tight text-[19px] font-bold tracking-[-0.04em] leading-none"
          style={{ color: wordColor }}
        >
          O<span style={{ color: accentColor }}>2</span>Health
        </span>
      )}
    </span>
  );
}
