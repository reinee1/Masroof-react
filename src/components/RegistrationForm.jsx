import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import axios from "axios";
import PasswordInput from "@/components/ui/PasswordInput";
import DatePickerInput from "@/components/ui/DatePickerInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const registerSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z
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
            message: "Date of birth is required",
            path: [],
          });
          return z.NEVER;
        }
        if (val >= new Date()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Date of Birth must be in the past",
            path: [],
          });
          return z.NEVER;
        }
      }),

    email: z.string().min(1, "Email is required").email("Invalid email"),
    password: z
      .string()
      .nonempty("Password is required")
      .min(6, "Password must be at least 6 characters"),
    password_confirmation: z

      .string()

      .nonempty("Confirm password is required"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
  });

const RegistrationForm = () => {
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      dateOfBirth: null,
      email: "",
      password: "",
      password_confirmation: "",
    },
    mode: "onTouched",
  });
  const {
    control,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (data) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/register`, data);
      toast.success("Account created successfully!");
      form.reset();
    } catch (err) {
      console.error(err);
      if (err.response?.data?.errors) {
        Object.entries(err.response.data.errors).forEach(([key, message]) => {
          toast.error(`${key}: ${message}`);
        });
      } else if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-3xl shadow-lg p-8 max-w-lg w-full mx-4">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Masroof</h1>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Create an account
          </h2>
          <p className="text-gray-600 text-sm">
            Enter your details below to create your account.
          </p>
          <p className="text-sm text-gray-700 mt-1">
            Already have an account?{" "}
            <a
              href="/login"
              className="!text-gray-600 !underline hover:!text-gray-500 font-medium"
            >
              Sign in
            </a>
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Joe" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Styles" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="dateOfBirth"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <DatePickerInput
                      value={field.value}
                      onChange={field.onChange}
                      ref={field.ref}
                      className={fieldState.error ? "border-red-500" : ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="name@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="password"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      {...field}
                      error={fieldState.error?.message}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="password_confirmation"
              render={({ field, fieldState }) => {
                return (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        error={fieldState.error?.message}
                      />
                    </FormControl>
                  </FormItem>
                );
              }}
            />
            <Button
              type="submit"
              variant="default"
              onClick={form.handleSubmit(onSubmit)}
              className="w-full !bg-black !text-white hover:!bg-gray-800"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Create Account"
              )}
            </Button>
            <p className="text-xs text-center text-gray-500 mt-2">
              By creating an account, you agree to our{" "}
              <a
                href="/terms"
                className="!text-gray-500 !underline hover:!text-gray-700 transition"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                className="!text-gray-500 !underline hover:!text-gray-700 transition"
              >
                Privacy Policy
              </a>
              .
            </p>
          </form>
        </Form>
      </div>
    </div>
  );
};
export default RegistrationForm;
