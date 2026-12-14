import {
  Bike,
  Briefcase,
  GraduationCap,
  Hammer,
  Hotel,
  PartyPopper,
  ShoppingBag,
  Smile,
  Sparkles,
  Sprout,
  Truck,
  Utensils,
} from "lucide-react";

// On importe chaque icône une par une (et pas "toutes les icônes")
// pour que le site reste léger.
const icons = {
  Bike,
  Briefcase,
  GraduationCap,
  Hammer,
  Hotel,
  PartyPopper,
  ShoppingBag,
  Smile,
  Sparkles,
  Sprout,
  Truck,
  Utensils,
};

export default function CategoryIcon({ name, className = "size-5" }) {
  const Icon = icons[name] ?? Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
