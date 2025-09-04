import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const ProfileAvatar = () => {
  const user = useSelector((state) => state.auth.user);

  const name =
    user?.firstName || user?.lastName
      ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`
      : user?.name?.[0] ?? "U"; 

  const initials = name.toUpperCase();
  
  return (
    <Avatar className="h-9 w-9 cursor-pointer bg-muted">
      <AvatarImage
        src={user?.profileImage || ""}
        alt={`${user?.firstName} ${user?.lastName}`}
      />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
};

export default ProfileAvatar;
