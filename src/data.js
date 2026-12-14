// Curated realistic homemade masalas with dedicated local spice imagery
export const INITIAL_MASALAS = [
  {
    id: 1,
    name: "Kashmiri Mirch Powder",
    category: "Ground Masalas",
    basePrice: 140,
    heatLevel: "Mild Heat • Rich Red",
    cookingUse: "Tandoori marinades, Rogan Josh, Paneer Tikka & vibrant curries",
    ingredients: "100% Sun-dried Kashmiri Byadagi & Guntur chillies, stem-removed & cold-ground",
    image: "/images/kashmiri-mirch-powder.jpg"
  },
  {
    id: 2,
    name: "Roasted Chana (Besan) Powder",
    category: "Ground Masalas",
    basePrice: 110,
    heatLevel: "Nutty & Earthy",
    cookingUse: "Curry thickening, kadhi, pakora batters & traditional sweets",
    ingredients: "100% slow-roasted Bengal gram (chana dal), stone-ground in small batches",
    image: "/images/chana-powder.jpg"
  },
  {
    id: 3,
    name: "Ceylon Cinnamon Powder",
    category: "Ground Masalas",
    basePrice: 185,
    heatLevel: "Sweet & Warm",
    cookingUse: "Biryani, masala chai, baked goods, curries & spiced desserts",
    ingredients: "100% pure Ceylon cinnamon quills finely ground for maximum essential oils",
    image: "/images/cinnamon-powder.jpg"
  },
  {
    id: 4,
    name: "Malabar Clove Powder",
    category: "Ground Masalas",
    basePrice: 165,
    heatLevel: "Bold & Pungent",
    cookingUse: "Garam masala blends, Mughlai gravies, pulao & festive spice mixes",
    ingredients: "Handpicked aromatic Malabar whole cloves, shade-dried & cold-ground",
    image: "/images/clove-powder.jpg"
  },
  {
    id: 5,
    name: "Malabar Black Pepper Powder",
    category: "Ground Masalas",
    basePrice: 155,
    heatLevel: "Sharp & Fiery",
    cookingUse: "Rasam, pepper chicken, soups, marinades & table seasoning",
    ingredients: "Bold Tellicherry black peppercorns freshly coarse-ground",
    image: "/images/black-pepper-powder.jpg"
  },
  {
    id: 6,
    name: "White Pepper Powder",
    category: "Ground Masalas",
    basePrice: 190,
    heatLevel: "Clean & Subtle Heat",
    cookingUse: "Creamy white gravies, soups, continental sauces & biryanis",
    ingredients: "Ripe sun-soaked Malabar pepper berries hulled and finely milled",
    image: "/images/white-pepper-powder.jpg"
  },
  {
    id: 7,
    name: "Aromatic Nutmeg (Jaiphal) Powder",
    category: "Ground Masalas",
    basePrice: 210,
    heatLevel: "Warm & Nutty",
    cookingUse: "Shahi korma, kheer, halwa, garam masala & festive sweets",
    ingredients: "Whole Kerala nutmeg seeds freshly grated and milled",
    image: "/images/nutmeg-powder.jpg"
  },
  {
    id: 8,
    name: "Whole & Ground Mace (Javitri)",
    category: "Whole Spices",
    basePrice: 240,
    heatLevel: "Delicate & Fragrant",
    cookingUse: "Hyderabadi Dum Biryani, Nihari, Rogan Josh & royal spice blends",
    ingredients: "Sun-dried crimson-amber nutmeg arils (javitri) sorted by hand",
    image: "/images/mace-powder.jpg"
  },
  {
    id: 9,
    name: "All-in-One Masala-e-Magic",
    category: "Signature Blends",
    basePrice: 95,
    heatLevel: "Savory • Balanced",
    cookingUse: "Everyday dry sabzis, stir-fries, noodles & quick tiffin recipes",
    ingredients: "Roasted cumin, coriander, turmeric, red chilli, clove & green cardamom",
    image: "/images/masala-magic.jpg"
  }
];

// Preset spice image paths for Admin convenience when adding or editing masalas
export const IMAGE_PRESETS = [
  { label: "Kashmiri Mirch", url: "/images/kashmiri-mirch-powder.jpg" },
  { label: "Cinnamon Powder", url: "/images/cinnamon-powder.jpg" },
  { label: "Clove Powder", url: "/images/clove-powder.jpg" },
  { label: "Black Pepper", url: "/images/black-pepper-powder.jpg" },
  { label: "White Pepper", url: "/images/white-pepper-powder.jpg" },
  { label: "Nutmeg Powder", url: "/images/nutmeg-powder.jpg" },
  { label: "Mace (Javitri)", url: "/images/mace-powder.jpg" },
  { label: "Chana Powder", url: "/images/chana-powder.jpg" },
  { label: "Masala Magic", url: "/images/masala-magic.jpg" }
];

export const INITIAL_FEEDBACK = [
  {
    id: 101,
    customerName: "Ananya Sharma",
    email: "ananya.sharma@example.com",
    spiceName: "Ceylon Cinnamon Powder",
    rating: 5,
    comment: "The aroma when you open the pouch is unreal! Made Sunday paneer biryani and everyone asked what secret masala I used.",
    date: "2026-12-08"
  },
  {
    id: 102,
    customerName: "Rahul Verma",
    email: "rahul.verma@example.com",
    spiceName: "Kashmiri Mirch Powder",
    rating: 5,
    comment: "Gives restaurant-style natural crimson color to tandoori chicken without making it overwhelmingly spicy.",
    date: "2026-12-10"
  }
];

export const INITIAL_ORDERS = [
  {
    orderId: "SN-482910",
    customerName: "Ananya Sharma",
    customerEmail: "ananya.sharma@example.com",
    phone: "+91 98490 11223",
    address: "Villa 18, Banjara Greens, Road No. 12, Hyderabad",
    paymentMethod: "UPI",
    totalAmount: 510,
    status: "Shipped",
    orderDate: "2026-12-10",
    items: [
      { name: "Ceylon Cinnamon Powder", weight: 100, qty: 2, price: 185 },
      { name: "Kashmiri Mirch Powder", weight: 100, qty: 1, price: 140 }
    ]
  },
  {
    orderId: "SN-391045",
    customerName: "Rahul Verma",
    customerEmail: "rahul.verma@example.com",
    phone: "+91 91234 56789",
    address: "Flat 304, Madhapur Heights, Hitech City, Hyderabad",
    paymentMethod: "Card",
    totalAmount: 685,
    status: "Delivered",
    orderDate: "2026-12-07",
    items: [
      { name: "Whole & Ground Mace (Javitri)", weight: 250, qty: 1, price: 465 },
      { name: "Roasted Chana (Besan) Powder", weight: 100, qty: 2, price: 110 }
    ]
  }
];
