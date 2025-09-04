"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { twMerge } from "tailwind-merge";

function formatDate(date) {
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function isValidDate(date) {
  return date instanceof Date && !isNaN(date.getTime());
}

const DatePickerInput = React.forwardRef(
  ({ value, onChange, className, error, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const [date, setDate] = React.useState(value ?? null);
    const [month, setMonth] = React.useState(value ?? new Date());
    const [inputValue, setInputValue] = React.useState(formatDate(value));

    React.useEffect(() => {
      setDate(value ?? null);
      setMonth(value ?? new Date());
      setInputValue(formatDate(value));
    }, [value]);

    return (
      <div className="relative flex gap-2">
        <Input
          ref={ref}
          id="date"
          value={inputValue}
          placeholder="Select a date"
          className={twMerge(
            "bg-background pr-10",
            className,
            error ? "!border-red-600 focus:ring-red-500" : ""
          )}
          onChange={(e) => {
            const val = e.target.value;
            if (val.trim() === "") {
              setInputValue("");
              setDate(null);
              onChange?.(undefined);
              return;
            }
            const parsed = new Date(val);
            setInputValue(val);
            if (isValidDate(parsed)) {
              const normalized = new Date(parsed);
              normalized.setHours(12, 0, 0, 0);
              setDate(normalized);
              setMonth(normalized);
              onChange?.(normalized);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
            }
          }}
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              id="date-picker"
              variant="ghost"
              className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
            >
              <CalendarIcon className="size-3.5" />
              <span className="sr-only">Select date</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto overflow-hidden p-2"
            align="end"
            alignOffset={-8}
            sideOffset={5}
          >
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              month={month}
              onMonthChange={setMonth}
              onSelect={(newDate) => {
                if (!newDate) return;
                const normalized = new Date(newDate);
                normalized.setHours(12, 0, 0, 0);
                setDate(normalized);
                setInputValue(formatDate(normalized));
                setOpen(false);
                onChange?.(normalized);
              }}
             
            />
          </PopoverContent>
        </Popover>
      </div>
    );
  }
);

DatePickerInput.displayName = "DatePickerInput";

export default DatePickerInput;
