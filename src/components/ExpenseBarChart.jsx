import axios from "@/lib/axios";
import React, { useEffect, useState, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";

const chartConfig = {
  monthlyExpenses: { label: "Monthly Expenses", color: "#00c951" },
};

export default function ExpenseBarChart({ selectedHousehold }) {
  const [data, setData] = useState([]);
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
      .get("/dashboard/monthly-expenses", { params })
      .then((res) => {
        if (!alive) return;
        setData(res.data?.data || []);
      })
      .catch((e) => {
        if (!alive) return;
        console.error("Fetch monthly expenses failed:", e);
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
    <div
      className="rounded-xl border bg-background p-6 w-full"
      aria-busy={loading || undefined}
    >
      <h3 className="text-base font-semibold mb-4 pl-[4px]">
        Monthly Expenses
      </h3>

      <div className="h-[360px]">
        {loading ? (
          <div className="h-full w-full flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ChartContainer
            key={householdId} 
            config={chartConfig}
            className="h-[360px] w-full"
          >
            <BarChart data={data}>
              <XAxis
                dataKey="month"
                stroke="#888888"
                fontSize={12}
                tickMargin={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis
                width={28}
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip />
              <Bar
                dataKey="monthlyExpenses"
                fill="var(--color-monthlyExpenses)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </div>
    </div>
  );
}
