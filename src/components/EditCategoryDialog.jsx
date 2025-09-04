import React from "react";
import { useForm } from "react-hook-form";
import axios from "@/lib/axios";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ColorPicker, useColor, ColorService } from "react-color-palette";
import "react-color-palette/css";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

const schema = z.object({
  name: z
    .string()
    .min(1, "The name field is required.")
    .max(255, "The name may not be greater than 255 characters."),
  color: z.string().min(1, "Color is required."),
});

export default function EditCategoryDialog({
  open,
  onClose,
  category,
  onUpdated,
}) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name || "",
      color: category?.color || "#000000",
    },
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;

  const [color, setColor] = useColor(category?.color || "#000000");
  React.useEffect(() => {
    const hex = category?.color || "#000000";
    reset({
      name: category?.name || "",
      color: hex,
    });
    try {
      setColor(ColorService.convert("hex", hex));
    } catch {
      setColor((prev) => ({ ...prev, hex }));
    }
  }, [category, reset, setColor]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        color: color.hex, 
      };

      const res = await axios.put(
        `/household/categories/${category.id}`,
        payload
      );

      toast.success(res?.data?.message || "Category updated successfully!");
      onUpdated?.(res.data?.data || res.data);
      reset();
      onClose();
    } catch (err) {
      const backendError = err.response?.data?.errors?.name?.[0];
      toast.error(
        backendError || "Failed to update category. Please try again."
      );
    }
  };

  const handleClose = (nextOpen) => {
    if (!nextOpen) {
      reset({
        name: category?.name || "",
        color: category?.color || "#000000",
      });
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
          <DialogDescription>
            Update the category name and color.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Category name"
                      disabled={isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <input
                        type="hidden"
                        {...field}
                        value={color.hex}
                        readOnly
                      />
                      <ColorPicker
                        color={color}
                        onChange={setColor}
                        hideInput={["rgb", "hsv"]}
                        height={160}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
