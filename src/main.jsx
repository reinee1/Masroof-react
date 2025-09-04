import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { isTokenExpired } from "@/utils/auth";

const currentPath = window.location.pathname;
const guestRoutePatterns = [
  /^\/login$/,
  /^\/sign-up$/,
  /^\/forgot-password$/,
  /^\/reset-password(\/[^/]+)?$/,
  /^\/post-reset-password$/,
  /^\/verify-email\/[^/]+\/[^/]+$/, 
];

const token = localStorage.getItem("token");
const isGuestRoute = guestRoutePatterns.some((pattern) =>
  pattern.test(currentPath)
);
if (isTokenExpired(token) && !isGuestRoute) {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("selectedHousehold");
  window.location.href = "/login";
} else {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <BrowserRouter>
        <Provider store={store}>
          <App />
        </Provider>
      </BrowserRouter>
    </React.StrictMode>
  );
}
