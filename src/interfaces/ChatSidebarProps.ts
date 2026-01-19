import { Friend } from "./Friend";

export interface ChatSidebarProps {
  onSelectFriend: (friend: Friend) => void;
}