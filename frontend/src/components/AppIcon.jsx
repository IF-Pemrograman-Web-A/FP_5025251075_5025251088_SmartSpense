import {
  Banknote,
  BookOpen,
  Briefcase,
  Building,
  Car,
  CircleEllipsis,
  CreditCard,
  Gamepad2,
  Gift,
  HeartPulse,
  House,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
} from "lucide-react";

export const ICONS = {
  wallet: Wallet,
  briefcase: Briefcase,
  "trending-up": TrendingUp,
  gift: Gift,
  "plus-circle": PlusCircle,
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  "book-open": BookOpen,
  receipt: Receipt,
  "gamepad-2": Gamepad2,
  "heart-pulse": HeartPulse,
  house: House,
  "circle-ellipsis": CircleEllipsis,
  building: Building,
  "credit-card": CreditCard,
  banknote: Banknote,
  tag: Tag,
};

export default function AppIcon({ name, size = 24, color }) {
  const Icon = ICONS[name];
  if (Icon)
    return (
      <Icon
        size={size}
        color={color}
        aria-hidden="true"
        className="inline shrink-0"
      />
    );
  return <span aria-hidden="true">{name || "🏷️"}</span>;
}
