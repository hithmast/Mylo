import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatPlaceholderName } from "@/lib/placeholders";

interface PlaceholderInputProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
}

export default function PlaceholderInput({ name, value, onChange }: PlaceholderInputProps) {
  const formattedName = formatPlaceholderName(name);
  
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <Label className="block text-sm font-medium text-slate-700 w-32">
        <span className="font-mono text-primary bg-primary/10 px-1 py-0.5 rounded text-xs">
          {"{{"}{name}{"}}"}
        </span>
      </Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${formattedName.toLowerCase()}`}
        className="flex-1"
      />
    </div>
  );
}
