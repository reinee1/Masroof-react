import axios from "@/lib/axios";
import React, { useEffect, useState } from "react";
import {
  Wallet,
  ArrowDownToLine,
  TrendingUp,
  ArrowUpFromLine,
  TrendingDown,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SummaryCards = ({ selectedHousehold }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value ?? 0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params =
          selectedHousehold?.id && selectedHousehold?.id !== "all"
            ? { household_id: selectedHousehold.id }
            : {};

        const [
          balanceRes,
          savedThisMonthRes,
          avgSavedRes,
          spentThisMonthRes,
          avgSpentRes,
        ] = await Promise.all([
          axios.get("/dashboard/balance", { params }),
          axios.get("/dashboard/saved-this-month", { params }),
          axios.get("/dashboard/avg-saved-per-month", { params }),
          axios.get("/dashboard/spent-this-month", { params }),
          axios.get("/dashboard/avg-spent-per-month", { params }),
        ]);

        setSummary({
          balance: balanceRes.data.data,
          saved_this_month: savedThisMonthRes.data.data,
          avg_saved: avgSavedRes.data.data,
          spent_this_month: spentThisMonthRes.data.data,
          avg_spent: avgSpentRes.data.data,
        });
      } catch (e) {
        console.error("Failed to fetch summary data:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedHousehold]);

  const Value = ({ children }) => (
    <CardContent className="min-h-[36px] flex items-center">
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <span className="text-2xl font-bold text-foreground">{children}</span>
      )}
    </CardContent>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <Value>{formatCurrency(summary?.balance)}</Value>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
          <ArrowDownToLine className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <Value>{formatCurrency(summary?.saved_this_month)}</Value>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Average Monthly Savings
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <Value>{formatCurrency(summary?.avg_saved)}</Value>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Monthly Spending
          </CardTitle>
          <ArrowUpFromLine className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <Value>
          {formatCurrency(Math.abs(summary?.spent_this_month ?? 0))}
        </Value>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Average Monthly Spending
          </CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <Value>{formatCurrency(Math.abs(summary?.avg_spent ?? 0))}</Value>
      </Card>
    </div>
  );
};

export default SummaryCards;
