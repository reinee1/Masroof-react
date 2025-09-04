import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { isTokenExpired } from "@/utils/auth";
import { connectEcho, disconnectEcho } from "./echoClient";
import { ensureUserSubscription, leaveUserSubscription } from "./subscriptionRegistry";
import { fetchNotifications, prependNotification } from "@/store/reducers/notificationsSlice";

export default function NotificationsGate() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const fetchedForUserRef = useRef(null);

  useEffect(() => {
    if (!token || !user || !user.id || isTokenExpired(token)) {
      leaveUserSubscription();
      disconnectEcho();
      fetchedForUserRef.current = null;
      return;
    }

    const userId = user.id;

    const key = String(userId);
    if (fetchedForUserRef.current !== key) {
      fetchedForUserRef.current = key;
      dispatch(fetchNotifications());
    }

    const handleNewNotification = (notificationData) => {
      dispatch(prependNotification(notificationData));
    };

    let isSubscribed = false;

    connectEcho(token)
      .then(() => {
        ensureUserSubscription(userId, handleNewNotification);
        isSubscribed = true;
      })
      .catch();

    return () => {
      if (isSubscribed) {
        leaveUserSubscription();
        disconnectEcho();
      }
    };
  }, [dispatch, token, user?.id]);

  return null;
}
