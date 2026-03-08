// components/AnimatedThemeToggle.tsx
import React, { useState, useEffect } from "react";

interface AnimatedThemeToggleProps {
    className?: string;
}

const AnimatedThemeToggle: React.FC<AnimatedThemeToggleProps> = ({
    className = "",
}) => {
    const [isDark, setIsDark] = useState<boolean>(false);
    const [isAnimating, setIsAnimating] = useState<boolean>(false);

    useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
    ).matches;

    if (savedTheme) {
        setIsDark(savedTheme === "dark");
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
    } else if (systemPrefersDark) {
        setIsDark(true);
        document.documentElement.classList.add("dark");
    }
    }, []);

    const toggleTheme = (): void => {
    setIsAnimating(true);

    // Add animation class
    const button = document.getElementById("theme-toggle-btn");
    button?.classList.add("animate-bounce");

    setTimeout(() => {
        const newTheme = !isDark;
        setIsDark(newTheme);
        localStorage.setItem("theme", newTheme ? "dark" : "light");
        document.documentElement.classList.toggle("dark", newTheme);

      // Remove animation class
        button?.classList.remove("animate-spin");
        setIsAnimating(false);
    }, 300);
    };

    return (
    <button
        id="theme-toggle-btn"
        onClick={toggleTheme}
        disabled={isAnimating}
        className={`
        relative w-16 h-8 rounded-full p-1
        transition-colors duration-300
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
        ${isDark ? "bg-gray-800" : "bg-yellow-300"}
        ${className}
        `}
        aria-label="Toggle theme"
    >
      {/* Toggle thumb */}
        <div
        className={`
            absolute w-6 h-6 rounded-full 
            bg-white shadow-lg
            transform transition-transform duration-300
            ${isDark ? "translate-x-8" : "translate-x-0"}
            ${isAnimating ? "scale-90" : "scale-100"}
        `}
        >
        {/* Icons inside thumb */}
        <div className="absolute inset-0 flex items-center justify-center">
            {isDark ? (
            <svg
                className="w-3 h-3 text-gray-800"
                fill="currentColor"
                viewBox="0 0 20 20"
            >
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
            ) : (
            <svg
                className="w-3 h-3 text-yellow-500"
                fill="currentColor"
                viewBox="0 0 20 20"
            >
                <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
                />
            </svg>
            )}
        </div>
        </div>

      {/* Background icons */}
        <div className="absolute inset-0 flex justify-between items-center px-1.5">
        <svg
            className="w-3 h-3 text-yellow-600 opacity-50"
            fill="currentColor"
            viewBox="0 0 20 20"
        >
            <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1z" />
        </svg>
        <svg
            className="w-3 h-3 text-gray-600 opacity-50"
            fill="currentColor"
            viewBox="0 0 20 20"
        >
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
        </div>
    </button>
    );
};

export default AnimatedThemeToggle;
