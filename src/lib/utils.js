export function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeWhatsAppNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "2347068932999";
  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  if (digits.startsWith("234")) {
    return digits;
  }
  return digits;
}

export function buildOrderWhatsAppUrl(order, storeWhatsAppNumber) {
  const phone = normalizeWhatsAppNumber(storeWhatsAppNumber);
  const itemsText = (order.items || [])
    .map((item, idx) => {
      const variantParts = [
        item.selected_size ? `Size: ${item.selected_size}` : null,
        item.selected_color ? `Color: ${item.selected_color}` : null,
      ].filter(Boolean);
      const variantStr =
        variantParts.length > 0 ? ` (${variantParts.join(", ")})` : "";
      return `${idx + 1}. ${item.product_name}${variantStr} × ${item.quantity} — ${formatNaira(item.line_total)}`;
    })
    .join("\n");

  const lines = [
    `Hello Holla Collections! 👋`,
    `I have made a bank transfer for my order and would like to confirm payment.`,
    ``,
    `*Order Reference:* ${order.order_number}`,
    `*Customer:* ${order.customer_name}`,
    `*Phone:* ${order.customer_phone}`,
    `*Delivery Address:* ${order.delivery_address}, ${order.delivery_state}`,
    ``,
    `*Order Items:*`,
    itemsText,
    ``,
    `*Total Paid:* ${formatNaira(order.total)}`,
    order.notes ? `*Note:* ${order.notes}` : null,
    ``,
    `I will attach my transfer receipt below. Thank you!`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines)}`;
}

export function buildProductInquiryWhatsAppUrl(
  productName,
  price,
  storeWhatsAppNumber,
  selectedSize,
  selectedColor
) {
  const phone = normalizeWhatsAppNumber(storeWhatsAppNumber);
  const variantParts = [
    selectedSize ? `Size: ${selectedSize}` : null,
    selectedColor ? `Color: ${selectedColor}` : null,
  ].filter(Boolean);
  const variantStr =
    variantParts.length > 0 ? ` (${variantParts.join(", ")})` : "";

  const message = `Hello Holla Collections! 👋\nI'm interested in *${productName}*${variantStr} listed at ${formatNaira(price)}. Is it currently available?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppUrl(
  customerPhone,
  orderNumber,
  customerName
) {
  const phone = normalizeWhatsAppNumber(customerPhone);
  const message = `Hello ${customerName}, this is Holla Collections regarding your order *${orderNumber}*.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const ORDER_STATUS_META = {
  pending_payment: {
    label: "Pending Transfer",
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
  },
  payment_confirmed: {
    label: "Payment Confirmed",
    colorClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  processing: {
    label: "Processing",
    colorClass: "bg-blue-50 text-blue-800 border-blue-200",
    dotClass: "bg-blue-500",
  },
  shipped: {
    label: "Shipped",
    colorClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    dotClass: "bg-indigo-500",
  },
  delivered: {
    label: "Delivered",
    colorClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
  },
  cancelled: {
    label: "Cancelled",
    colorClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-500",
  },
};

export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT - Abuja",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

// Full 20-category library — admin can add all at once, or toggle individual ones on/off
export const CATEGORY_LIBRARY = [
  { name: "Women's Fashion", slug: "womens-fashion", description: "Stylish dresses, tops, two-piece sets, and everyday wear for women.", display_order: 1 },
  { name: "Men's Fashion", slug: "mens-fashion", description: "Quality polos, jackets, shirts, trousers, and smart-casual outfits for men.", display_order: 2 },
  { name: "Kids' Clothing", slug: "kids-clothing", description: "Comfortable, adorable outfits and everyday essentials for kids.", display_order: 3 },
  { name: "Shoes & Footwear", slug: "shoes", description: "Trendy sneakers, loafers, heels, slides, and everyday footwear.", display_order: 4 },
  { name: "Bags & Accessories", slug: "bags-and-accessories", description: "Handbags, totes, backpacks, wallets, sunglasses, and statement accessories.", display_order: 5 },
  { name: "Jewellery & Watches", slug: "jewellery", description: "Necklaces, bracelets, earrings, rings, and luxury-inspired timepieces.", display_order: 6 },
  { name: "Beauty & Personal Care", slug: "beauty-and-personal-care", description: "Skincare, cosmetics, grooming kits, and self-care essentials.", display_order: 7 },
  { name: "Home Appliances", slug: "home-appliances", description: "Blenders, air fryers, irons, and smart everyday home appliances.", display_order: 8 },
  { name: "Gadgets & Electronics", slug: "gadgets-and-electronics", description: "Smartwatches, wireless earbuds, power banks, and everyday tech.", display_order: 9 },
  { name: "Kitchen Utensils & More", slug: "kitchen-utensils-and-more", description: "Cookware, storage sets, flasks, and practical kitchen tools.", display_order: 10 },
  { name: "Perfumes & Fragrances", slug: "perfumes-and-fragrances", description: "Long-lasting perfumes, body mists, oud, and signature scents.", display_order: 11 },
  { name: "Hair & Wigs", slug: "hair-and-wigs", description: "Wigs, extensions, hair tools, and hair care essentials.", display_order: 12 },
  { name: "Lingerie & Sleepwear", slug: "lingerie-and-sleepwear", description: "Comfortable loungewear, pyjamas, and intimate essentials.", display_order: 13 },
  { name: "Activewear & Sportswear", slug: "activewear-and-sportswear", description: "Gym sets, jerseys, tracksuits, and fitness accessories.", display_order: 14 },
  { name: "Home Decor & Bedding", slug: "home-decor-and-bedding", description: "Bedsheets, duvets, organizers, lamps, and modern home accents.", display_order: 15 },
  { name: "Baby & Maternity", slug: "baby-and-maternity", description: "Diaper bags, baby gear, feeding essentials, and maternity wear.", display_order: 16 },
  { name: "Phone & Tech Accessories", slug: "phone-accessories", description: "Phone cases, fast chargers, ring lights, stands, and cables.", display_order: 17 },
  { name: "Travel & Luggage", slug: "travel-and-luggage", description: "Suitcases, duffel bags, travel organizers, and neck pillows.", display_order: 18 },
  { name: "Stationery & Office", slug: "stationery-and-office", description: "Notebooks, desk organizers, office tools, and school supplies.", display_order: 19 },
  { name: "Gift Sets & Combos", slug: "gift-sets-and-combos", description: "Curated gift boxes, value bundles, and special occasion sets.", display_order: 20 },
];

export const FLYER_DEFAULT_CATEGORIES = CATEGORY_LIBRARY.slice(0, 10);

export const SIZE_PRESET_GROUPS = [
  {
    group: "Clothing",
    items: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "One Size", "Free Size"],
  },
  {
    group: "Shoes (EU)",
    items: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"],
  },
  {
    group: "Kids / Age",
    items: ["0-3M", "3-6M", "6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-7Y", "8-10Y", "10-12Y"],
  },
  {
    group: "Bags / Volume / Pack",
    items: ["Mini", "Small", "Medium", "Large", "Extra Large", "50ml", "100ml", "250ml", "500ml", "1L", "2L", "5L"],
  },
];

export const SIZE_QUICK_BUNDLES = [
  { label: "Clothing (S–XL)", values: ["S", "M", "L", "XL"] },
  { label: "Full Clothing (S–3XL)", values: ["S", "M", "L", "XL", "2XL", "3XL"] },
  { label: "Women Shoes (37–42)", values: ["37", "38", "39", "40", "41", "42"] },
  { label: "Men Shoes (40–45)", values: ["40", "41", "42", "43", "44", "45"] },
];

export const COLOR_PRESETS = [
  { name: "Black", hex: "#0F172A" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Royal Blue", hex: "#1D63DC" },
  { name: "Navy Blue", hex: "#0B3B8C" },
  { name: "Sky Blue", hex: "#38BDF8" },
  { name: "Red", hex: "#DC2626" },
  { name: "Wine", hex: "#7F1D1D" },
  { name: "Burgundy", hex: "#881337" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Blush Pink", hex: "#F9A8D4" },
  { name: "Rose Gold", hex: "#D4A373" },
  { name: "Gold", hex: "#D97706" },
  { name: "Silver", hex: "#CBD5E1" },
  { name: "Grey", hex: "#64748B" },
  { name: "Charcoal", hex: "#334155" },
  { name: "Brown", hex: "#78350F" },
  { name: "Coffee", hex: "#5C3A21" },
  { name: "Beige", hex: "#E7D8C9" },
  { name: "Cream", hex: "#FEF3C7" },
  { name: "Nude", hex: "#E6B89C" },
  { name: "Green", hex: "#16A34A" },
  { name: "Olive Green", hex: "#4D7C0F" },
  { name: "Mint", hex: "#6EE7B7" },
  { name: "Yellow", hex: "#EAB308" },
  { name: "Mustard", hex: "#CA8A04" },
  { name: "Orange", hex: "#EA580C" },
  { name: "Purple", hex: "#7C3AED" },
  { name: "Lilac", hex: "#C4B5FD" },
  { name: "Multicolor", hex: "conic-gradient(#EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EF4444)" },
];

export function getColorSwatch(colorName) {
  const normalized = String(colorName || "").trim().toLowerCase();
  const exact = COLOR_PRESETS.find((c) => c.name.toLowerCase() === normalized);
  if (exact) return exact.hex;
  const partial = COLOR_PRESETS.find(
    (c) =>
      normalized.includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(normalized)
  );
  return partial ? partial.hex : "#94A3B8";
}
