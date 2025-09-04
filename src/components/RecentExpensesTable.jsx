import axios from "@/lib/axios";
import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CardContent, CardTitle, CardHeader, Card } from "@/components/ui/card";

export default function RecentExpensesTable({ selectedHousehold }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true); 
  
  const householdId = useMemo(
    () => selectedHousehold?.id ?? "all",
    [selectedHousehold?.id]
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);

    const params = householdId !== "all" ? { household_id: householdId } : {};

    axios
      .get("/dashboard/recent-expenses", { params })
      .then((res) => {
        if (!alive) return;
        setItems(res.data?.data ?? []);
      })
      .catch((e) => {
        if (!alive) return;
        console.error("Failed to load recent expenses", e);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [householdId]);

  return (
    <Card className="w-full" aria-busy={loading || undefined}>
      <CardHeader className="pb-1">
        <CardTitle className="text-base font-semibold">
          Recent Transactions
        </CardTitle>
        <p className="text-sm text-muted-foreground">Your last 5 expenses.</p>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="h-[260px] w-full flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : items.length ? (
          <div className="space-y-8">
            {items.map((row, idx) => {
              const initials = (row.paid_by || "")
                .split(" ")
                .filter(Boolean)
                .map((s) => s[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-base font-normal">
                        {initials || "NA"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {row.paid_by || "Unknown"}
                      </p>
                      {row.email && (
                        <p className="text-sm text-muted-foreground">
                          {row.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      $
                      {Math.abs(row.amount).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-[260px] w-full flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              No recent transactions.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
