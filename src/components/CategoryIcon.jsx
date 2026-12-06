import React from "react";
import {
  Baby,
  Briefcase,
  Dumbbell,
  Footprints,
  Gem,
  Gift,
  Heart,
  Home,
  Lamp,
  Laptop,
  Luggage,
  PenTool,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  UtensilsCrossed,
  Wind,
} from "lucide-react";

const ICON_RULES = [
  { keys: ["women", "dress", "lady"], Icon: Shirt },
  { keys: ["men", "shirt", "polo"], Icon: Shirt },
  { keys: ["kid", "child"], Icon: Baby },
  { keys: ["baby", "maternity"], Icon: Baby },
  { keys: ["shoe", "footwear", "sneaker"], Icon: Footprints },
  { keys: ["bag", "handbag", "accessor"], Icon: ShoppingBag },
  { keys: ["jewel", "watch", "ring", "gold"], Icon: Gem },
  { keys: ["beauty", "skin", "care", "cosmetic"], Icon: Sparkles },
  { keys: ["perfume", "fragrance", "scent"], Icon: Wind },
  { keys: ["hair", "wig"], Icon: Sparkles },
  { keys: ["lingerie", "sleep"], Icon: Heart },
  { keys: ["active", "sport", "gym", "fitness"], Icon: Dumbbell },
  { keys: ["appliance", "blender"], Icon: Home },
  { keys: ["decor", "bedding", "lamp"], Icon: Lamp },
  { keys: ["gadget", "electronic", "tech"], Icon: Laptop },
  { keys: ["phone", "charger", "mobile"], Icon: Smartphone },
  { keys: ["kitchen", "utensil", "cook"], Icon: UtensilsCrossed },
  { keys: ["travel", "luggage", "suitcase"], Icon: Luggage },
  { keys: ["stationery", "office", "school"], Icon: PenTool },
  { keys: ["gift", "combo", "bundle"], Icon: Gift },
  { keys: ["work", "business"], Icon: Briefcase },
];

export function CategoryIcon({ slug = "", name = "", className = "h-7 w-7" }) {
  const haystack = `${slug} ${name}`.toLowerCase();
  const match = ICON_RULES.find((rule) =>
    rule.keys.some((k) => haystack.includes(k))
  );
  const IconComp = match ? match.Icon : Tag;
  return <IconComp className={className} />;
}
