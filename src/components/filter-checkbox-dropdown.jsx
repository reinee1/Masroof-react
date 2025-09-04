import React, { useState, useMemo } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus } from "lucide-react";

export function FilterCheckboxDropdown({
  label,
  options = [],
  selected = [],
  onChange = () => {},
  searchable = true,
  icon,
}) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const filteredOptions = useMemo(() => {
    return options.filter(
      (option) =>
        typeof option.label === "string" &&
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  const toggleOption = (val) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const defaultIcon = (
    <div className="mr-1 h-3.5 w-3.5 rounded-full border border-current flex items-center justify-center">
      <Plus className="h-2 w-2" />
    </div>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-fit h-8 px-1.5 !text-[14px] !border-gray-400 !bg-white font-medium !border-dashed rounded-md bg-muted hover:!bg-muted/70 gap-1.5"
        >
          {icon ?? defaultIcon}
          <span>{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        {searchable && (
          <div onClick={(e) => e.stopPropagation()}>
            <Input
              placeholder={`Search ${label.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
          </div>
        )}
        <div className="max-h-60 overflow-y-auto space-y-1">
          {filteredOptions.map((option) => {
            const isChecked = selected.includes(option.value);
            return (
              <div
                key={option.value}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-muted cursor-pointer"
                onClick={() => toggleOption(option.value)}
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggleOption(option.value)}
                />
                <span className="text-sm">{option.label}</span>
              </div>
            );
          })}
          {filteredOptions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">
              No results
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
