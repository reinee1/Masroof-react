import React, { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "@/lib/axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Command,
  CommandList,
  CommandItem,
  CommandEmpty,
} from "@/components/ui/command";

const ROLE_OPTIONS = [
  { value: "editor", label: "Editor" },
  { value: "member", label: "Member" },
];

const schema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .refine((email) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }, "Please enter a valid email address."),
  role: z.enum(["editor", "member"], { required_error: "Role is required" }),
});

function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export default function InviteMemberModal({ open, onOpenChange, householdId }) {
  const [emailSuggestions, setEmailSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const inputRef = useRef();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: "member" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const { handleSubmit, setValue, reset, formState, watch } = form;
  const emailValue = watch("email");
  const debouncedEmail = useDebounce(emailValue, 300);

  useEffect(() => {
    async function fetchSuggestions() {
      if (!open) return;

      const query = (debouncedEmail || "").trim();
      if (query.length < 3) {
        setEmailSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      setLoadingSuggestions(true);
      try {
        const { data } = await axios.get(
          `/invitations/${householdId}/users/search`,
          { params: { q: query, limit: 8 } }
        );

        const users = Array.isArray(data?.data) ? data.data : data || [];
        setEmailSuggestions(users);
        setShowSuggestions(true);
        setSelectedSuggestionIndex(-1);
      } catch (error) {
        console.error("Search error:", error);
        toast.error("Failed to search users.");
        setEmailSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setLoadingSuggestions(false);
      }
    }

    fetchSuggestions();
  }, [debouncedEmail, open, householdId]);

  useEffect(() => {
    if (!open) {
      reset({ email: "", role: "member" });
      setEmailSuggestions([]);
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
      setLoadingSuggestions(false);
    }
  }, [open, reset]);

  const selectSuggestion = (user) => {
    setValue("email", user.email, { shouldValidate: true });
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    inputRef.current?.focus();
  };

  const onSubmit = async (values) => {
    try {
      const response = await axios.post(
        `invitations/households/${householdId}/invite`,
        { email: values.email, role: values.role }
      );
      const message =
        response?.data?.message ||
        response?.data?.msg ||
        response?.data?.data?.message ||
        "Invitation sent successfully.";
      toast.success(message);
      onOpenChange(false);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to send invitation.";
      if (error?.response?.status === 400 || error?.response?.status === 404) {
        toast.error(message);
      } else if (error?.response?.status === 422) {
        const errors = error?.response?.data?.errors;
        if (errors && typeof errors === "object") {
          const firstError = Object.values(errors)[0];
          toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
        } else {
          toast.error(message);
        }
      } else {
        toast.error(message);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite Member</DialogTitle>
          <DialogDescription>
            Enter an email address and assign a role to invite a user to this
            household.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <FormItem className="relative">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        ref={(el) => {
                          inputRef.current = el;
                          field.ref(el);
                        }}
                        placeholder="Enter email address..."
                        onFocus={() => {
                          if (
                            emailSuggestions.length > 0 &&
                            debouncedEmail.length >= 3
                          ) {
                            setShowSuggestions(true);
                          }
                        }}
                        onBlur={() => {
                          setTimeout(() => {
                            setShowSuggestions(false);
                            setSelectedSuggestionIndex(-1);
                          }, 200);
                          field.onBlur();
                        }}
                        className={`pr-10 ${
                          fieldState.invalid
                            ? "border-destructive focus-visible:ring-destructive"
                            : ""
                        }`}
                        aria-invalid={fieldState.invalid}
                        autoComplete="email"
                      />
                      {loadingSuggestions && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </FormControl>
                  {showSuggestions && emailSuggestions.length > 0 && (
                    <div
                      className="absolute z-50 w-full top-full mt-1"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      <Command
                        shouldFilter={false}
                        className="rounded-md border border-border bg-popover shadow-md max-h-32 overflow-y-auto"
                      >
                        <CommandList>
                          <CommandEmpty>No results</CommandEmpty>
                          {emailSuggestions.map((user, index) => {
                            const active = selectedSuggestionIndex === index;
                            return (
                              <CommandItem
                                key={user.id ?? user.email ?? index}
                                value={user.email}
                                onSelect={() => selectSuggestion(user)}
                                onMouseEnter={() =>
                                  setSelectedSuggestionIndex(index)
                                }
                                className={
                                  active
                                    ? "bg-accent text-accent-foreground"
                                    : ""
                                }
                              >
                                <div className="min-w-0 flex flex-col">
                                  {user.name ? (
                                    <>
                                      <div className="truncate font-medium text-foreground">
                                        {user.name}
                                      </div>
                                      <div className="truncate text-xs text-muted-foreground">
                                        {user.email}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="truncate text-foreground">
                                      {user.email}
                                    </div>
                                  )}
                                </div>
                              </CommandItem>
                            );
                          })}
                        </CommandList>
                      </Command>
                    </div>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              className="w-full"
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <FormControl className="w-full">
                    <Select
                      className="w-full"
                      value={field.value}
                      onValueChange={(value) =>
                        setValue("role", value, { shouldValidate: true })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent className="w-full">
                        {ROLE_OPTIONS.map((role) => (
                          <SelectItem
                            key={role.value}
                            value={role.value}
                            className="w-full"
                          >
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Invitation"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
