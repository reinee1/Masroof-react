import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter,
} from "@/components/ui/sheet";
import {
  Form, FormField, FormItem, FormLabel, FormControl, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import DatePickerInput from "@/components/ui/DatePickerInput";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Title is required."),
  category_id: z.string().min(1, ),
  amount: z.preprocess(
    (v) => (v === "" || v === undefined ? undefined : Number(v)),
    z.number().positive()
  ),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
  start_date: z.preprocess((val) => {
    if (val == null || val === "") return undefined;
    const d = val instanceof Date ? val : new Date(val);
    return isNaN(d.getTime()) ? undefined : d;
  }, z.date()),
});

export default function EditRecurringExpenseSheet({ open, onOpenChange, recurring, onUpdated }) {
  const { selectedHousehold } = useSelector((s) => s.household);
  const householdId = typeof selectedHousehold === "object" ? selectedHousehold?.id : selectedHousehold;

  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      category_id: "",
      amount: "",
      frequency: "monthly",
      start_date: undefined,
    },
    mode: "onSubmit",
  });

  const recId = recurring?.id ?? null;
  useEffect(() => {
    if (!open || !recId) return;
    form.reset({
      title: recurring.title ?? recurring.name ?? "",
      category_id: recurring.category?.id
        ? String(recurring.category.id)
        : recurring.category_id
        ? String(recurring.category_id)
        : "",
      amount:
        recurring.amount != null ? String(Math.abs(Number(recurring.amount))) : "",
      frequency: (recurring.frequency || "monthly").toLowerCase(),
      start_date: recurring.start_date ? new Date(recurring.start_date) : undefined,
    });
   
  }, [open, recId]);

  useEffect(() => {
    if (!open) return;
    if (!householdId) {
      setCategories([]);
      toast.error("No household selected.");
      return;
    }
    const controller = new AbortController();
    (async () => {
      setCategoryLoading(true);
      try {
        const res = await axios.get(`/household/${householdId}/categories`, { signal: controller.signal });
        setCategories(res.data?.data || []);
      } catch (e) {
        if (!controller.signal.aborted) {
          toast.error(e.response?.data?.message || "Failed to load categories.");
        }
      } finally {
        setCategoryLoading(false);
      }
    })();
    return () => controller.abort();
  }, [open, householdId]);

  const toYMD = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d);

  const onSubmit = async (values) => {
    if (!recId || !householdId) return;
    try {
      setSaving(true);
      await axios.put(`/household/${householdId}/recurring-expenses/${recId}`, {
        title: values.title,
        category_id: Number(values.category_id),
        amount: Number(values.amount),
        frequency: values.frequency,
        start_date: toYMD(values.start_date),
      });
      toast.success("Recurring expense updated.");
      onUpdated?.();
      onOpenChange(false); // close
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to update recurring expense.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col h-full">
        <SheetHeader className="px-5 pt-9">
          <SheetTitle className="text-2xl">Edit Recurring Expense</SheetTitle>
          <SheetDescription>Update the rule details.</SheetDescription>
        </SheetHeader>

        <div className="p-5 flex-grow overflow-y-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              {/* Title */}
              <FormField name="title" control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl><Input placeholder="e.g., Netflix" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Category */}
              <FormField name="category_id" control={form.control} render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange} disabled={categoryLoading}>
                      <SelectTrigger className={cn(error && "border-red-600 focus:ring-red-500")}>
                        <SelectValue placeholder={categoryLoading ? "Loading..." : "Select a category"} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.length === 0 ? (
                          <SelectItem disabled value="__empty__">No categories found</SelectItem>
                        ) : (
                          categories.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Amount */}
              <FormField name="amount" control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0.01"
                      value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value)}
                      className="no-arrows" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Frequency */}
              <FormField name="frequency" control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Select a frequency" /></SelectTrigger>
                      <SelectContent>
                        {["daily","weekly","monthly","yearly"].map((f) => (
                          <SelectItem key={f} value={f}>{f[0].toUpperCase()+f.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Start date */}
              <FormField name="start_date" control={form.control} render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <DatePickerInput value={field.value || undefined} onChange={field.onChange}
                      className={cn(error && "border-red-600 focus:ring-red-500")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </form>
          </Form>
        </div>

        <SheetFooter className="px-5 py-5 gap-2 mt-auto">
          <Button type="submit" disabled={saving} className="w-full"
            onClick={form.handleSubmit(onSubmit)}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {saving ? "Saving..." : "Save changes"}
          </Button>
          <Button type="button" variant="outline" className="w-full"
            onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
