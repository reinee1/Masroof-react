import React, { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Bell, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  markRead,
  markAllRead,
  markAsReadOptimistically,
} from "@/store/reducers/notificationsSlice";
import { cn } from "@/lib/utils";

const EmptyState = () => (
  <div className="py-8 text-center text-sm text-muted-foreground">
    <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
    <p>No notifications yet</p>
    <p className="text-xs mt-1">You'll see new notifications here</p>
  </div>
);

const NotificationItem = ({ notification, onClick, isLast }) => {
  const isUnread = !(notification.read || notification.read_at);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <DropdownMenuItem
        onClick={() => onClick(notification)}
        className={cn(
          "flex items-start gap-3 py-3 px-4 cursor-pointer focus:bg-accent/60",
          "hover:bg-accent/40 transition-colors duration-150",

          isUnread ? "bg-accent/30 border-l-2 border-l-[#84cc16]" : ""
        )}
      >
        <div
          className={cn(
            "mt-1.5 h-2 w-2 rounded-full flex-shrink-0",
            isUnread ? "bg-[#84cc16]" : "bg-transparent"
          )}
        />

        <div className="flex-1 min-w-0">
          <div
            className={cn(
              "text-sm leading-5 break-words",
              isUnread ? "font-medium text-foreground" : "text-muted-foreground"
            )}
          >
            {notification.message || notification.title || "Notification"}
          </div>

          {(notification.created_at || notification.createdAt) && (
            <div className="mt-1 text-xs text-muted-foreground">
              {formatDate(notification.created_at || notification.createdAt)}
            </div>
          )}
        </div>

        {isUnread && (
          <div className="mt-1 flex-shrink-0">
            <div className="h-1.5 w-1.5 rounded-full bg-[#84cc16]" />
          </div>
        )}
      </DropdownMenuItem>

      {!isLast && <DropdownMenuSeparator className="my-0" />}
    </>
  );
};

export default function NotificationBell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, unreadCount, loadedOnce, loading } = useSelector(
    (s) => s.notifications
  );
  const [open, setOpen] = useState(false);

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) =>
          new Date(b.created_at || b.createdAt || 0) -
          new Date(a.created_at || a.createdAt || 0)
      ),
    [items]
  );

  const goToUrl = (url) => {
    try {
      const u = new URL(url, window.location.origin);
      if (u.origin === window.location.origin) {
        navigate(u.pathname + u.search + u.hash);
      } else {
        window.location.assign(u.href);
      }
    } catch {
      navigate(url);
    }
  };

  const onItemClick = async (notification) => {
    try {
      setOpen(false);

      if (!notification.read && !notification.read_at) {
        dispatch(markAsReadOptimistically(String(notification.id)));
        await dispatch(markRead(String(notification.id))).unwrap();
      }

      if (notification.url) {
        goToUrl(notification.url);
      }
    } catch {}
  };

  const onMarkAllRead = async () => {
    try {
      await dispatch(markAllRead()).unwrap();
    } catch {}
  };

  const hasNotifications = sorted.length > 0;
  const hasUnread = unreadCount > 0;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "relative h-10 w-10 p-0 transition-colors duration-150",
            hasUnread && "text-blue-600 hover:text-blue-700"
          )}
          aria-label={`Notifications${
            hasUnread ? ` (${unreadCount} unread)` : ""
          }`}
        >
          <Bell
            className={cn(
              "h-5 w-5 transition-transform duration-150",
              hasUnread && "animate-pulse"
            )}
          />
          {hasUnread && (
            <span
              className={cn(
                "absolute -top-1 -right-1 inline-flex items-center justify-center",
                "rounded-full text-[10px] font-medium min-w-[16px] h-[16px] px-[4px]",
                "bg-red-600 text-white shadow-sm",
                "animate-in fade-in zoom-in duration-200"
              )}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-96 p-0 shadow-lg">
        <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b">
          <DropdownMenuLabel className="p-0 text-base font-semibold">
            Notifications
            {hasUnread && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({unreadCount} new)
              </span>
            )}
          </DropdownMenuLabel>

          {hasNotifications && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onMarkAllRead}
              className="text-xs h-7 px-2"
              disabled={!hasUnread}
            >
              Mark all read
            </Button>
          )}
        </div>

        {loading && !loadedOnce ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
            Loading notifications...
          </div>
        ) : !hasNotifications ? (
          <EmptyState />
        ) : (
          <ScrollArea className="max-h-[400px]">
            <div className="py-2">
              {sorted.map((notification, index) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={onItemClick}
                  isLast={index === sorted.length - 1}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
