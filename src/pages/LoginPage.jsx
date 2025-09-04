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
import PasswordInput from "@/components/ui/PasswordInput";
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
import { useDispatch } from "react-redux";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export default function LoginForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isTypingEmail, setIsTypingEmail] = useState(false);

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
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

    const cleanedValues = {
      email: values.email.trim(),
      password: values.password,
    };

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/login`,
        cleanedValues,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      const data = response.data;
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          token: data.data.token,
          user: {
            email: data.data.email,
            firstName: data.data.first_name,
            lastName: data.data.last_name,
            id: data.data.id,
          },
        },
      });
      localStorage.setItem("token", data.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: data.data.email,
          firstName: data.data.first_name,
          lastName: data.data.last_name,
           id: data.data.id,
        })
      );

      navigate("/");
    } catch (error) {
      const { response } = error;

      if (response) {
        const { status, data } = response;

        if (status === 422 && data.errors) {
          if (data.errors.password) {
            setError("password", {
              type: "manual",
              message: data.errors.password[0],
            });
          } else {
            setError("root", {
              type: "manual",
              message: "Invalid email or password. Try again.",
            });
          }
        } else if (status === 401) {
          setError("root", {
            type: "manual",
            message: data.message || "Invalid email or password. Try again.",
          });
        } else {
          setError("root", {
            type: "manual",
            message: "Login failed. Try again.",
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
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription className="text-gray-600">
            Enter your details below to login.
            <p className="text-gray-600 text-sm">
              Don't have an account?{" "}
              <Link
                to="/sign-up"
                className="!underline !text-gray-600 hover:text-gray-800"
              >
                Sign up
              </Link>
            </p>
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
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

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                      <Link
                        to="/forgot-password"
                        className="text-sm !text-gray-600 hover:!text-gray-400"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          clearErrors(["password", "root"]);
                        }}
                        error={errors.password?.message}
                      />
                    </FormControl>
                    <FormMessage/>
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
                className="w-full "
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  "Login"
                )}
              </Button>
            </form>
          </Form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">
              </span>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            By creating an account, you agree to our{" "}
            <Link
              to="/terms"
              className="!underline !text-gray-600 hover:text-gray-800"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="!underline !text-gray-600 hover:text-gray-800"
            >
              Privacy Policy
            </Link>
            .
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
