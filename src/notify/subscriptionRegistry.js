import { getEcho } from "./echoClient";

let subscribedUserId = null;
let currentSubscription = null;

export function ensureUserSubscription(userId, onNotification) {
  const echo = getEcho();
  if (!echo || !userId) return;

  if (subscribedUserId === userId && currentSubscription) return;

  if (subscribedUserId && subscribedUserId !== userId) {
    leaveUserSubscription();
  }

  const channelName = `App.Models.User.${userId}`;

  try {
    currentSubscription = echo.private(channelName);
    currentSubscription.subscribed(() => {});
    currentSubscription.error(() => {});
    currentSubscription.listen(".notification.created", (eventData) => {
      if (typeof onNotification === "function") {
        onNotification(eventData);
      }
    });

    subscribedUserId = userId;
  } catch {
    currentSubscription = null;
    subscribedUserId = null;
  }
}

export function leaveUserSubscription() {
  if (!currentSubscription) {
    subscribedUserId = null;
    return;
  }

  const echo = getEcho();
  const channelName = `App.Models.User.${subscribedUserId}`;

  try {
    if (echo) echo.leave(channelName);
  } finally {
    currentSubscription = null;
    subscribedUserId = null;
  }
}
