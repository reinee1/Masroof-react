import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import axios from "@/lib/axios";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ColorPicker, useColor } from "react-color-palette";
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

export default function AddCategoryModal({ open, onClose, onSuccess }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      color: "#000000",
    },
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;

  const { selectedHousehold } = useSelector((state) => state.household);
  const [color, setColor] = useColor("hex", "#000000");

  const resetForm = () => {
    reset();
    setColor({
      hex: "#000000",
      rgb: { r: 0, g: 0, b: 0, a: 1 },
      hsv: { h: 0, s: 0, v: 0, a: 1 },
    });
  };

  const onSubmit = async (data) => {
    try {
      if (!selectedHousehold?.id) {
        toast.error("No household selected.");
        return;
      }

      const payload = { ...data, color: color.hex };

      const res = await axios.post(
        `/household/${selectedHousehold.id}/categories`,
        payload
      );
      toast.success(res?.data?.message || "Category added successfully!");
      resetForm();
      onSuccess?.();
      onClose();
    } catch (err) {
      const backendError = err.response?.data?.errors?.name?.[0];
      toast.error(backendError || "Something went wrong. Please try again.");
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Category</DialogTitle>
          <DialogDescription>
            Create a new category and assign it a name and color.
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
              render={() => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <FormControl>
                    <div>
                      <ColorPicker
                        color={color}
                        onChange={setColor}
                        hideInput={["rgb", "hsv"]}
                        style={{ width: "100%" }}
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
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Add"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
