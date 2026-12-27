/**
 * The menu. Edit names, prices, notes and veg flags here.
 *
 * `art` picks the drawn plate (see components/PlateArt.tsx for the kinds).
 * `photo` is set ONLY when a real photo shows that exact dish. If the cafe
 * supplies more dish photos, drop them in public/plates and add `photo`.
 *
 * Source: online menu snapshot gathered 25 Dec 2026. Confirm with the cafe.
 */
export type Art = { kind: string; a?: string; b?: string; bits?: string };
export type Dish = { id: string; cat: string; name: string; price: number; veg: boolean; note: string; art: Art; photo?: string };

type Row = [name: string, price: number, veg: 0 | 1, note: string, art: Art, photo?: string];

const rows: Record<string, Row[]> = {
  "Small Plates": [
    ["Crispy Corn", 666, 1, "Golden corn, garlic, herbs, mild spice", { kind: "corn" }],
    ["Dahi Ke Kebab", 598, 1, "Hung-curd kebabs, crisp outside, soft inside", { kind: "patties", a: "#d99b4e" }],
    ["Tandoori Paneer", 718, 1, "Kashmiri chilli, spiced yogurt, clay-oven char", { kind: "tikka", a: "#e0692b" }],
    ["Dragon Paneer", 718, 1, "Indo-Chinese garlic-chilli toss", { kind: "tikka", a: "#c8321f", bits: "#4c9a4a" }],
    ["Uncover Cotton Kebab", 695, 1, "Melt-in-mouth signature veg kebab", { kind: "patties", a: "#ecd0a0" }],
    ["Korean Corn Dog", 589, 0, "Crispy batter, sweet-savoury crunch", { kind: "corndog" }],
    ["Afgani Chicken Tikka", 799, 0, "Cashew-cream and cheese marinade", { kind: "tikka", a: "#e8b56a" }, "/plates/afgani-chicken-tikka.webp"],
    ["Drums of Heaven", 753, 0, "Spicy garlic sauce, bell peppers", { kind: "wings", a: "#c23a1e" }],
    ["Gochujang Chicken Wings", 753, 0, "Korean glaze, sesame, spring onion", { kind: "wings", a: "#a82a18", bits: "#fff1cf" }],
    ["Prawn Tikka", 999, 0, "Tandoori masala, flash-seared", { kind: "prawn" }],
  ],
  "Dimsum & Asian": [
    ["Veg Momos", 623, 1, "Steamed, herbed, spicy chutney", { kind: "momo" }],
    ["Momo Jhol", 652, 1, "Nepali sesame-tomato-chilli broth", { kind: "jhol", a: "#d9702c" }],
    ["Honey Chilli Potato", 543, 1, "Sweet-spicy sesame glaze", { kind: "fries", a: "#d2611f" }],
    ["Chilli Garlic Noodles", 591, 1, "Burnt garlic, red chillies, wok fire", { kind: "noodles", a: "#e0913a" }],
    ["Thai Green Curry Veg", 519, 1, "Coconut milk, Thai basil", { kind: "curry", a: "#9fbf5f", b: "#f4f1d8" }],
    ["Thai Red Curry Chicken", 589, 0, "Creamy coconut, herbs", { kind: "curry", a: "#d95a33", b: "#f3d3b0" }],
    ["Gochujang Chicken Bowl", 569, 0, "Korean chicken over rice", { kind: "ricebowl", a: "#b5301b" }],
    ["Korean Chicken Bao", 719, 0, "Pillowy bao, crispy Korean chicken", { kind: "bao" }],
  ],
  "Pizza & Pasta": [
    ["Margherita Pizza", 709, 1, "Mozzarella, tomato, herbs", { kind: "pizza", a: "#d5402a", b: "#fff6e0" }, "/plates/margherita-pizza.webp"],
    ["Mediterranean Pizza", 699, 1, "Olives, peppers, jalapeno", { kind: "pizza", a: "#e9b44c", b: "#2b2a28" }, "/plates/mediterranean-pizza.webp"],
    ["Makhani Paneer Tikka Pizza", 719, 1, "Smoky paneer, makhani sauce", { kind: "pizza", a: "#e07a35", b: "#fbe6b8" }],
    ["Peri Peri Chicken Pizza", 819, 0, "Fiery chicken, mozzarella, onion", { kind: "pizza", a: "#e3a03c", b: "#b5432a" }],
    ["Chicken Pepperoni Hot Honey", 829, 0, "Pepperoni with a hot-honey drizzle", { kind: "pepperoni", a: "#e9b44c", b: "#b52a1c" }],
    ["Alfredo Pasta", 768, 1, "Rich cheese-cream sauce", { kind: "penne", a: "#f3e2b0" }, "/plates/alfredo-pasta.webp"],
    ["Penne Parma Rosa", 623, 1, "Creamy pink sauce, a reviewer favourite", { kind: "penne", a: "#ee9b7c" }],
    ["Uncover Mac N Cheese", 647, 1, "Baked, golden, extra cheesy", { kind: "mac" }],
    ["Aglio Olio Peperoncino", 623, 1, "Olive oil, roasted garlic, chilli flakes", { kind: "noodles", a: "#efd183" }],
  ],
  "Indian Mains": [
    ["Uncover Dal Makhani", 724, 1, "Black lentils simmered overnight", { kind: "curry", a: "#6e3420", b: "#f6e3c6" }],
    ["Kadai Paneer", 761, 1, "Capsicum, onion, spicy kadai masala", { kind: "chunky", a: "#c4511f", b: "#fdf0cf" }],
    ["Paneer Kali Mirch", 761, 1, "Creamy black-pepper gravy", { kind: "chunky", a: "#e9d3a6", b: "#fffaf0" }],
    ["Uncover Butter Chicken", 869, 0, "The signature makhani", { kind: "chunky", a: "#e2662a", b: "#c0461d" }],
    ["Murg Tikka Nawabi", 894, 0, "Saffron, cream, royal spices", { kind: "tikka", a: "#e9a531" }],
    ["Chicken Chettinad", 894, 0, "Roasted Chettinad spices, curry leaves", { kind: "chunky", a: "#7c3b1d", b: "#a65a2c" }],
    ["Rogan-e-Josh", 966, 0, "Slow-braised mutton, red gravy", { kind: "chunky", a: "#a32819", b: "#6d2a1a" }],
    ["Hyderabadi Murgh Dum Biryani", 785, 0, "Layered basmati, dum-sealed", { kind: "biryani" }],
    ["Butter Naan", 85, 1, "Charred, butter-basted", { kind: "naan" }],
    ["Garlic Naan", 99, 1, "Roasted garlic, coriander", { kind: "naan", bits: "#4c8a3f" }],
    ["Uncover Family Naan", 135, 1, "Colossal, made for tearing and sharing", { kind: "bignaan" }],
  ],
  Continental: [
    ["Grilled Fish Lemon Sauce", 700, 0, "Herbed lemon-butter finish", { kind: "fillet", a: "#f0d9a8", b: "#ffd94a" }],
    ["Lemon Rosemary Chicken", 719, 0, "Light, juicy, herb-grilled", { kind: "fillet", a: "#d99a4e", b: "#ffd94a" }],
    ["Chicken Ala King", 719, 0, "Creamy mushroom sauce", { kind: "chunky", a: "#f0ddb4", b: "#e2b67c" }],
    ["Mushroom Stroganoff", 598, 1, "Creamy multi-mushroom classic", { kind: "mushroom" }],
    ["Cottage Cheese Timbale", 669, 1, "Baked layers, cheese sauce", { kind: "timbale" }],
    ["Turkish Eggs", 579, 0, "Hung curd, garlic butter, chilli", { kind: "eggs" }],
    ["Avocado Smash Toast", 467, 1, "Smashed avo, chilli flakes", { kind: "toast" }],
    ["Uncover Croissant Sandwich", 539, 1, "Buttery, flaky, garden-filled", { kind: "croissant" }],
  ],
  "Platters & Brunch": [
    ["Tandoori Veg Feast", 1049, 1, "Paneer, mushroom, broccoli, kebabs", { kind: "platter", a: "#e0802f", b: "#4f8f3f" }],
    ["Tandoori Non-Veg Feast", 1199, 0, "Tikka, malai, seekh, tandoori chicken", { kind: "platter", a: "#c43f1f", b: "#e8c27e" }],
    ["Macho Nachos", 529, 1, "Cheese sauce, jalapeno, crunch", { kind: "nachos" }],
    ["Vada Pao Slider", 489, 1, "Mumbai street soul, mini bun", { kind: "slider" }],
  ],
  "Drinks & Dessert": [
    ["Cold Coffee", 329, 1, "Chilled, creamy, a known-for", { kind: "glass", a: "#a9774a", b: "#f3e0c4" }],
    ["Brownie Shake", 349, 1, "Rich, decadent, crowd favourite", { kind: "shake", a: "#6b3d26", b: "#3c1f13" }],
    ["Kit Kat Shake", 349, 1, "Chocolate-lover territory", { kind: "shake", a: "#9a5f3a", b: "#c8321f" }],
    ["Mango Bubble Tea", 389, 1, "Tropical, chewy pearls", { kind: "boba", a: "#f7b32f" }],
    ["Matcha Bubble Tea", 389, 1, "Refreshing matcha hint", { kind: "boba", a: "#a9c46c" }],
    ["Blueberry Blast Smoothie", 419, 1, "Fruity and fresh", { kind: "glass", a: "#6a4fa3", b: "#c9b8ea" }],
    ["Brownie with Ice Cream", 359, 1, "Warm, fudgy, vanilla scoop", { kind: "brownie" }],
  ],
  "Winter Specials": [
    ["Murgh Saag + Kalonji Naan", 849, 0, "Seasonal saag, crisp naan", { kind: "saag", a: "#e2b67c", b: "#efd3a0" }],
    ["Paneer Da Saag + Makki Roti", 659, 1, "Punjabi winter on a plate", { kind: "saag", a: "#fff6e0", b: "#eeb83e" }],
    ["Mutton Saag Punjabi Style", 949, 0, "With crispy naan", { kind: "saag", a: "#7a3a22", b: "#efd3a0" }],
  ],
};

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const categories = Object.keys(rows);
export const dishes: Dish[] = categories.flatMap((cat) =>
  rows[cat].map(([name, price, veg, note, art, photo]) => ({ id: slug(name), cat, name, price, veg: !!veg, note, art, photo })),
);
export const dishById = new Map(dishes.map((d) => [d.id, d]));
export const dish = (id: string): Dish => {
  const d = dishById.get(id);
  if (!d) throw new Error(`Unknown dish id: ${id}`);
  return d;
};

/** Plates that land on the table in the opening film. Real photos only. */
export const filmPlates = ["margherita-pizza", "afgani-chicken-tikka", "alfredo-pasta", "mediterranean-pizza"];

/** Favourites page, in order. The order came with the original concept site; the cafe should confirm it. */
export const favourites: { id: string; why: string }[] = [
  { id: "margherita-pizza", why: "The pizza reviewers keep naming." },
  { id: "uncover-mac-n-cheese", why: "Baked until the top goes gold." },
  { id: "brownie-shake", why: "Half drink, half dessert." },
  { id: "uncover-butter-chicken", why: "Tandoori chicken in buttery tomato makhani." },
  { id: "crispy-corn", why: "Gone before the mains arrive." },
  { id: "cold-coffee", why: "Chilled, creamy, any hour." },
];

export const winterSpecials = ["murgh-saag-kalonji-naan", "paneer-da-saag-makki-roti", "mutton-saag-punjabi-style"];
