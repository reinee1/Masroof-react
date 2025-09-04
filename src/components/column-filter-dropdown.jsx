import React from "react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"

export function ColumnFilterDropdown({
  columnId,
  options = [],
  onFetchOptions,
  selectedValues = [],
  onChange,
  label,
}) {
  const [dropdownOptions, setDropdownOptions] = React.useState(options)

  React.useEffect(() => {
    if (onFetchOptions) {
      onFetchOptions().then(setDropdownOptions)
    }
  }, [onFetchOptions])

  const handleToggle = (value) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter((v) => v !== value))
    } else {
      onChange([...selectedValues, value])
    }
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="text-sm px-2 h-8">
          {label || columnId}{" "}
          {selectedValues.length > 0 && `(${selectedValues.length})`}
          <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Select {label || columnId}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {dropdownOptions.map((option) => (
          <DropdownMenuCheckboxItem
            key={option}
            checked={selectedValues.includes(option)}
            onCheckedChange={() => handleToggle(option)}
          >
            {option}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
