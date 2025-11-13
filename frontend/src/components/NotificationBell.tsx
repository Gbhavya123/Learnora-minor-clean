import { useState, useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

const NotificationBell = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  // Fetch persisted notifications from backend when available
  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      const res = await api.get(`/notifications`);
      // response shape: { notifications: [...] }
      return res.data?.notifications || res.data || [];
    },
    enabled: !!user,
    staleTime: 30 * 1000,
  });

  // Local copy so we can update read state optimistically (backend endpoint not available)
  const [localNotifications, setLocalNotifications] = useState<Notification[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  // Sync query data into local state
  useEffect(() => {
    if (notifications && notifications.length) setLocalNotifications(notifications);
  }, [notifications]);

  // Connect to socket to receive real-time notifications (e.g., new messages)
  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    const socketUrl = (import.meta.env.VITE_SOCKET_URL as string) || rawApiUrl.replace(/\/api\/?$/, "");

    const s = io(socketUrl, { auth: { token }, transports: ["websocket", "polling"] });

    s.on("connect", async () => {
      // Fetch user's groups and join them so we receive group events
      try {
        const res = await api.get(`/users/${user.id}`);
        const userData = res.data?.user || res.data;
        const groups = userData?.groups || [];
        groups.forEach((g: any) => s.emit("join-group", g._id || g.id || g));
      } catch (err) {
        // ignore
      }
    });

    // Listen for new messages in groups and add a notification locally
    s.on("new-message", (message: any) => {
      const notif: Notification = {
        _id: `msg-${message._id}`,
        type: "group",
        title: `${message.user?.name || 'Someone'} sent a message`,
        message: message.message || "New message in your group",
        read: false,
        createdAt: message.createdAt || new Date().toISOString(),
        link: `/groups/${message.group}`,
      };

      setLocalNotifications((prev) => [notif, ...prev]);
    });

    s.on("disconnect", () => { });
    s.on("error", (e: any) => console.error("Socket error (notifications):", e));

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user]);

  const unreadCount = localNotifications.filter((n: Notification) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "challenge":
        return "🎯";
      case "group":
        return "👥";
      case "achievement":
        return "🏆";
      default:
        return "🔔";
    }
  };

  if (!user) return null;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {unreadCount} new
            </Badge>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[400px]">
          {localNotifications.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {localNotifications.map((notification: Notification) => (
                <DropdownMenuItem
                  key={notification._id}
                  className={`flex flex-col items-start p-3 cursor-pointer ${!notification.read ? "bg-primary/5" : ""
                    }`}
                  onClick={async () => {
                    // Optimistic UI
                    setLocalNotifications((prev) =>
                      prev.map((n) => (n._id === notification._id ? { ...n, read: true } : n))
                    );

                    // Persist read state when backend available
                    try {
                      await api.put(`/notifications/${notification._id}/read`);
                    } catch (err) {
                      // ignore network errors; UI stays optimistic
                    }

                    if (notification.link) {
                      window.location.href = notification.link;
                    }
                    setOpen(false);
                  }}
                >
                  <div className="flex items-start gap-3 w-full">
                    <span className="text-2xl mt-0.5">{getNotificationIcon(notification.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className={`text-sm font-semibold ${!notification.read ? "text-foreground" : "text-muted-foreground"}`}>
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </ScrollArea>
        {localNotifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-center justify-center cursor-pointer"
              onClick={async () => {
                setLocalNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                try {
                  await api.put('/notifications/mark-all-read');
                } catch (err) {
                  // ignore
                }
                setOpen(false);
              }}
            >
              <span className="text-sm text-muted-foreground">Mark all as read</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationBell;

