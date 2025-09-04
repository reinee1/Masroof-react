
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const roleOf = (obj) =>
  String(
    obj?.currentUserRole ??
      obj?.role ??
      obj?.my_role ??
      obj?.membership_role ??
      ""
  ).toLowerCase();

const isAllSelected = (sel) => sel == null || !sel?.id || sel?.id === "all";

export default function OwnerRoute() {
  const { selectedHousehold, households } = useSelector((s) => s.household);

  const ownsAny =
    Array.isArray(households) && households.some((h) => roleOf(h) === "owner");

  const allowed = isAllSelected(selectedHousehold)
    ? ownsAny
    : roleOf(selectedHousehold) === "owner";

  if (!allowed) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
