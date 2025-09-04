import React, { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import DatePickerInput from "@/components/ui/DatePickerInput";
import { Info, Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useSelector } from "react-redux";

const schema = z
  .object({
    description: z.string().min(1, "Title is required."),
    category_id: z.string().min(1, "Category is required."),
    date: z
      .preprocess((val) => {
        if (val === null || val === undefined || val === "") {
          return undefined;
        }
        const date = val instanceof Date ? val : new Date(val);
        return isNaN(date.getTime()) ? undefined : date;
      }, z.date().optional())
      .superRefine((val, ctx) => {
        if (val === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Date is required.",
            path: [],
          });
          return z.NEVER;
        }
      }),
    debit: z.preprocess(
      (v) => (v === "" || v === undefined ? undefined : Number(v)),
      z.number().positive("Debit must be > 0.").optional()
    ),
    credit: z.preprocess(
      (v) => (v === "" || v === undefined ? undefined : Number(v)),
      z.number().positive("Credit must be > 0.").optional()
    ),
  })
  .refine((d) => !!d.debit !== !!d.credit, {
    message: "Enter a positive Debit OR a positive Credit, not both.",
    path: ["debit"],
  })
  .refine((d) => !!d.debit !== !!d.credit, {
    message: "Enter a positive Debit OR a positive Credit, not both.",
    path: ["credit"],
  });

export default function EditExpenseSheet({
  open,
  onOpenChange,
  expense,
  onUpdated,
}) {
  const { selectedHousehold } = useSelector((s) => s.household);
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      description: "",
      category_id: "",
      date: undefined,
      debit: "",
      credit: "",
    },
    mode: "onSubmit",
  });

  const initialValues = useMemo(() => {
    if (!expense) return null;
    const amount = Number(expense.amount);
    return {
      description: expense.description ?? "",
      category_id: expense.category?.id ? String(expense.category.id) : "",
      date: expense.date ? new Date(expense.date) : undefined,
      debit: amount > 0 ? String(amount) : "",
      credit: amount < 0 ? String(Math.abs(amount)) : "",
    };
  }, [expense]);

  useEffect(() => {
    if (open && initialValues) {
      form.reset(initialValues);
    }
  }, [open, initialValues, form]);

  useEffect(() => {
    if (!open) return;
    if (!selectedHousehold?.id) {
      setCategories([]);
      toast.error("No household selected.");
      return;
    }
    const controller = new AbortController();
    (async () => {
      setCategoryLoading(true);
      try {
        const res = await axios.get(
          `/household/${selectedHousehold.id}/categories`,
          {
            signal: controller.signal,
          }
        );
        const list = res.data?.data || "No categories available";
        setCategories(list);
      } catch (error) {
        if (!controller.signal.aborted) {
          const backendError =
            error.response?.data?.errors?.name?.[0] ||
            "Failed to load categories.";
          toast.error(backendError);
        }
      } finally {
        setCategoryLoading(false);
      }
    })();
    return () => controller.abort();
  }, [open, selectedHousehold?.id]);

  const handleClose = (v) => {
    onOpenChange?.(v);
    if (!v) form.reset(initialValues || {});
  };

  const onSubmit = async (values) => {
    if (!expense?.id) return;
    try {
      setSaving(true);
      const amount =
        typeof values.debit === "number" ? values.debit : -values.credit;

      const payload = {
        description: values.description,
        category_id: Number(values.category_id),
        date: values.date,
        amount,
      };
      const res = await axios.put(`/household/expenses/${expense.id}`, payload);
      toast.success(res?.data?.message || "Expense updated.");
      handleClose(false);
      onUpdated?.();
    } catch (err) {
      const backendError =
        err.response?.data?.message ||
        err.response?.data?.errors?.name?.[0] ||
        "Failed to update expense.";
      toast.error(backendError);
    } finally {
      setSaving(false);
    }
  };

  const debitHasValue = !!form.watch("debit");
  const creditHasValue = !!form.watch("credit");

  return (
    <Sheet open={open} onOpenChange={handleClose} modal={false}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col h-full"
      >
        <SheetHeader className="px-5 pt-9">
          <SheetTitle className="text-2xl">Edit Expense</SheetTitle>
          <SheetDescription>
            Update title, category, date, or amount.
          </SheetDescription>
        </SheetHeader>

        <div className="p-5 flex-grow overflow-y-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Grocery at Carrefour"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category_id"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={categoryLoading}
                      >
                        <SelectTrigger
                          className={cn(
                            "w-full",
                            error && "border-red-600 focus:ring-red-500"
                          )}
                        >
                          <SelectValue
                            placeholder={
                              categoryLoading
                                ? "Loading..."
                                : "Select a category"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.length === 0 ? (
                            <SelectItem disabled value="__empty__">
                              No categories found
                            </SelectItem>
                          ) : (
                            categories.map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <DatePickerInput
                        value={field.value || undefined}
                        onChange={field.onChange}
                        className={cn(
                          error && "border-red-600 focus:ring-red-500"
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="debit"
                render={({ field }) => (
                  <FormItem className="gap-0">
                    <div className="flex items-center gap-2">
                      <FormLabel htmlFor="debit" className="m-0">
                        Debit Amount
                      </FormLabel>
                      {creditHasValue && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground"
                              >
                                <Info className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                              Clear <strong>Credit</strong> to enable this
                              field.
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    <FormDescription className="italic">
                      (Amount you receive)
                    </FormDescription>
                    <FormControl>
                      <Input
                        id="debit"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0.01"
                        placeholder="0.00"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        disabled={creditHasValue}
                        className={cn("no-arrows mt-2 mb-2")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="credit"
                render={({ field }) => (
                  <FormItem className="gap-0">
                    <div className="flex items-center gap-2">
                      <FormLabel htmlFor="credit" className="m-0">
                        Credit Amount
                      </FormLabel>
                      {debitHasValue && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground"
                              >
                                <Info className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                              Clear <strong>Debit</strong> to enable this field.
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    <FormDescription className="italic">
                      (Amount you pay)
                    </FormDescription>
                    <FormControl>
                      <Input
                        id="credit"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0.01"
                        placeholder="0.00"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        disabled={debitHasValue}
                        className={cn("no-arrows mt-2 mb-2")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>

        <SheetFooter className="px-5 py-5 gap-2 mt-auto">
          <Button
            type="submit"
            disabled={saving}
            className="w-full"
            onClick={form.handleSubmit(onSubmit)}
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {saving ? "Saving..." : "Save changes"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={saving}
            className="w-full"
          >
            Cancel
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
