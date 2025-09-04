import React from "react";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import SummaryCards from "@/components/SummaryCards";
import ExpenseBarChart from "@/components/ExpenseBarChart";
import RecentExpensesTable from "@/components/RecentExpensesTable";

export default function Dashboard() {
 
  const selectedHousehold = useSelector(
    (state) => state.household.selectedHousehold
  );
 

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground text-sm">
            Get a quick snapshot of your money in and money out
          </p>
        </div>

        <Button className="mt-4 sm:mt-0 text-sm  px-4 py-2 rounded-md">
          Download
        </Button>
      </div>
      <br></br>
      <SummaryCards selectedHousehold={selectedHousehold} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExpenseBarChart selectedHousehold={selectedHousehold} />
        <RecentExpensesTable selectedHousehold={selectedHousehold} />
      </div>
    </div>
  );
}
