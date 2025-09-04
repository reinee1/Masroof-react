import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function SearchBar({
  value = "",
  onChange = () => {},
  placeholder = "Search...",
  debounce = false,
  debounceDelay = 1000,
}) {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (debounce) {
      const timeout = setTimeout(() => {
        onChange(inputValue);
      }, debounceDelay);

      return () => clearTimeout(timeout);
    }
  }, [inputValue, debounce, debounceDelay, onChange]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);

    if (!debounce) {
      onChange(val);
    }
  };

  return (
    <div className="relative w-[380px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        className="pl-9 h-8"
      />
    </div>
  );
}
