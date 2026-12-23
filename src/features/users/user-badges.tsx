import { Badge } from "@/components/ui/badge";
import type { User } from "@/lib/types";

export function UserBadges({ user }: { user: User }) {
  return (
    <span className="flex flex-wrap gap-1">
      {user.blocked ? (
        <Badge variant="destructive">Blocked</Badge>
      ) : (
        <Badge variant={user.active ? "secondary" : "outline"}>{user.active ? "Active" : "Inactive"}</Badge>
      )}
      {!user.confirmEmail && <Badge variant="outline">Email not confirmed</Badge>}
    </span>
  );
}
