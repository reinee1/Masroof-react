import { Button } from "@/components/ui/button";
import { Plus} from "lucide-react";

export function ExpenseActions({ onCreateClick}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        // size="sm"
        className="gap-1"
        onClick={onCreateClick}
      >
        Create
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
