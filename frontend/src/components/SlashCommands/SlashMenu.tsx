"use client";

import { useState, useEffect, useRef } from "react";
import { SLASH_COMMANDS } from "@/lib/types";
import { Command } from "lucide-react";

interface SlashMenuProps {
  onSelect: (command: string) => void;
  onClose: () => void;
}

export default function SlashMenu({ onSelect, onClose }: SlashMenuProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = SLASH_COMMANDS.filter((cmd) =>
    cmd.command.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filtered.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filtered.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          onSelect(filtered[selectedIndex].command);
        }
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filtered, selectedIndex, onSelect, onClose]);

  if (filtered.length === 0) {
    return (
      <div
        ref={menuRef}
        className="absolute bottom-full left-0 w-80 bg-card border border-border rounded-lg shadow-lg mb-2"
      >
        <div className="p-4 text-center text-muted-foreground text-sm">
          Команда не найдена
        </div>
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      className="absolute bottom-full left-0 w-80 bg-card border border-border rounded-lg shadow-lg mb-2 overflow-hidden"
    >
      <div className="p-2 border-b border-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Command size={14} />
          <span>Slash команды</span>
        </div>
      </div>

      <div className="max-h-[200px] overflow-y-auto">
        {filtered.map((cmd, index) => (
          <button
            key={cmd.command}
            onClick={() => onSelect(cmd.command)}
            className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
              index === selectedIndex
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent/50"
            }`}
          >
            <span className="font-mono text-sm font-medium">{cmd.command}</span>
            <span className="text-sm text-muted-foreground">
              {cmd.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
