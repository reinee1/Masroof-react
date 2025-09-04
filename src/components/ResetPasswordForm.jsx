import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import PasswordInput from "@/components/ui/PasswordInput";
import axios from "axios";
import { Loader2 } from "lucide-react";

const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string().min(6, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export default function ResetPasswordForm() {
   const [searchParams] = useSearchParams();
   const { token: pathToken } = useParams();
   const navigate = useNavigate();
   const [loading, setLoading] = useState(false);
   const [showErrors, setShowErrors] = useState(false);
   const queryToken = searchParams.get("token");
   const email = searchParams.get("email");
   const token = pathToken || queryToken; 
   
  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
  });

  const {
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = form;

  const onSubmit = async (values) => {
    setShowErrors(true);
    if (!token || !email) {
      toast.error("Reset token or email is missing.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/reset-password`,
        {
          email: email,
          token: token,
          password: values.password,
          password_confirmation: values.confirmPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      toast.success("Password reset successful. You can now log in.");
      navigate("/post-reset-password");
    } catch (error) {
      const { response } = error;

      if (response) {
        const { status, data } = response;
        if (status === 422 && data.errors?.password) {
          setError("password", {
            type: "manual",
            message: data.errors.password[0],
          });
        } else {
          setError("root", {
            type: "manual",
            message: data.message || "Password reset failed.",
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
          <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
          <CardDescription className="text-gray-600">
            Enter your new password below.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Form {...form}>
            <form
              onSubmit={handleSubmit(
                (values) => {
                  setShowErrors(true);
                  onSubmit(values);
                },
                () => {
                  setShowErrors(true);
                }
              )}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          clearErrors(["password", "confirmPassword", "root"]);
                          setShowErrors(false);
                        }}
                        error={
                          showErrors ? errors.password?.message : undefined
                        }
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          clearErrors(["confirmPassword", "root"]);
                          setShowErrors(false);
                        }}
                        error={
                          showErrors
                            ? errors.confirmPassword?.message
                            : undefined
                        }
                      />
                    </FormControl>
                  </FormItem>
                )}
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
                  "Reset Password"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
