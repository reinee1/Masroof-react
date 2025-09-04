import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useNavigate, Link } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
});

export default function ForgotPasswordForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isTypingEmail, setIsTypingEmail] = useState(false);

  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const {
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = form;

  const onSubmit = async (values) => {
    setLoading(true);

    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/forgot-password`,
        { email: values.email.trim() },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );
      toast.success(
        "If this email exists, a password reset link has been sent."
      );
      form.reset();
    } catch (error) {
      const { response } = error;
      if (response) {
        const { status, data } = response;
        if (status === 422 && data.errors?.email) {
          setError("email", {
            type: "manual",
            message: data.errors.email[0],
          });
        } else {
          setError("root", {
            type: "manual",
            message:
              data.message || "Something went wrong. Please try again later.",
          });
        }
      } else {
        setError("root", {
          type: "manual",
          message: "Network error. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-50 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-center mb-4">
            <CardTitle className="text-4xl font-bold">MASROOF</CardTitle>
          </div>
          <CardTitle className="text-2xl font-bold">Forgot Password</CardTitle>
          <CardDescription className="text-gray-600">
            Enter your email to reset your password.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {submitted ? (
            <div className="text-center text-green-600 text-sm">
              If this email exists, a password reset link has been sent.
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => {
                    const showError = errors.email && !isTypingEmail;
                    return (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="name@example.com"
                            className={
                              showError
                                ? "border-red-600 focus:ring-red-600 focus:border-red-600"
                                : ""
                            }
                            onChange={(e) => {
                              field.onChange(e);
                              clearErrors("email");
                              setIsTypingEmail(true);
                            }}
                            onBlur={() => setIsTypingEmail(false)}
                          />
                        </FormControl>
                        {!isTypingEmail && <FormMessage />}
                      </FormItem>
                    );
                  }}
                />

                {errors.root && (
                  <p className="text-sm text-red-600 text-center">
                    {errors.root.message}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : (
                    "Send Reset Link"
                  )}
                </Button>
              </form>
            </Form>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Back to login</span>
            </div>
          </div>

          <div className="mt-2 text-center text-sm text-gray-600">
            <Link
              to="/login"
              className="!underline !text-gray-600 hover:text-gray-800"
            >
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
