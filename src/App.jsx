import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { Toaster } from "sonner";
import ForgotPasswordForm from "./components/ForgotPasswordForm";
import ResetPasswordForm from "./components/ResetPasswordForm";
import PostResetPasswordPage from "./components/PostResetPassowrdPage";
import VerifyEmailPage from "./components/VerifyEmailPage";
import LoginPage from "@/pages/LoginPage";
import RegistrationForm from "@/pages/RegistrationForm";
import Dashboard from "@/pages/Dashboard";
import Expenses from "@/pages/Expenses";
import Categories from "@/pages/Categories";
import Members from "@/pages/Members";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";
import GuestLayout from "@/layout/GuestLayout";
import ProtectedLayout from "@/layout/ProtectedLayout";
import ExpensesPage from "@/pages/Expenses";
import OwnerRoute from "@/routes/OwnerRoute";
import InvitationRequests from "./pages/InvitationRequests";
import RecurringExpense from "./pages/RecurringExpense";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Routes>
        <Route
          element={
            <GuestRoute>
              <GuestLayout />
            </GuestRoute>
          }
        ></Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sign-up" element={<RegistrationForm />} />
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password/:token" element={<ResetPasswordForm />} />
        <Route
          path="/verify-email/:userId/:hash"
          element={<VerifyEmailPage />}
        />
        <Route
          path="/post-reset-password"
          element={<PostResetPasswordPage />}
        />

        <Route
          element={
            <ProtectedRoute>
              <ProtectedLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/categories" element={<Categories />} />
          <Route
            path="/household/:householdId/expenses"
            element={<ExpensesPage />}
          />
          <Route path="/invitation-requests" element={<InvitationRequests />} />
          <Route path="/recurring-expenses" element={<RecurringExpense/>}/>

          <Route element={<OwnerRoute />}>
            <Route path="/members" element={<Members />} />
          </Route>
        </Route>
      </Routes>
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}

export default App;
