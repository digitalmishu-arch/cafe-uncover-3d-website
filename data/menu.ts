// Menu snapshot gathered 25 Dec 2026 from public listings. Prices are indicative —
// confirm with the cafe before commercial launch. Edit dishes here; the UI follows.
export type Dish = { category: string; name: string; price: number; veg: boolean; desc: string; image: string };
export const MENU: Dish[] = [
 {
  "category": "Small Plates",
  "name": "Crispy Corn",
  "price": 666,
  "veg": true,
  "desc": "Golden corn, garlic, herbs, mild spice",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Dahi Ke Kebab",
  "price": 598,
  "veg": true,
  "desc": "Hung-curd kebabs, crisp outside, soft inside",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Tandoori Paneer",
  "price": 718,
  "veg": true,
  "desc": "Kashmiri chilli, spiced yogurt, clay-oven char",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Dragon Paneer",
  "price": 718,
  "veg": true,
  "desc": "Indo-Chinese garlic-chilli toss",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Uncover Cotton Kebab",
  "price": 695,
  "veg": true,
  "desc": "Melt-in-mouth signature veg kebab",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Korean Corn Dog",
  "price": 589,
  "veg": false,
  "desc": "Crispy batter, sweet-savoury crunch",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Afgani Chicken Tikka",
  "price": 799,
  "veg": false,
  "desc": "Cashew-cream and cheese marinade",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Drums of Heaven",
  "price": 753,
  "veg": false,
  "desc": "Spicy garlic sauce, bell peppers",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Gochujang Chicken Wings",
  "price": 753,
  "veg": false,
  "desc": "Korean glaze, sesame, spring onion",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Small Plates",
  "name": "Prawn Tikka",
  "price": 999,
  "veg": false,
  "desc": "Tandoori masala, flash-seared",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Veg Momos",
  "price": 623,
  "veg": true,
  "desc": "Steamed, herbed, spicy chutney",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Momo Jhol",
  "price": 652,
  "veg": true,
  "desc": "Nepali sesame-tomato-chilli broth",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Honey Chilli Potato",
  "price": 543,
  "veg": true,
  "desc": "Sweet-spicy sesame glaze",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Chilli Garlic Noodles",
  "price": 591,
  "veg": true,
  "desc": "Burnt garlic, red chillies, wok fire",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Thai Green Curry Veg",
  "price": 519,
  "veg": true,
  "desc": "Coconut milk, Thai basil",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Thai Red Curry Chicken",
  "price": 589,
  "veg": false,
  "desc": "Creamy coconut, herbs",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Gochujang Chicken Bowl",
  "price": 569,
  "veg": false,
  "desc": "Korean chicken over rice",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Dimsum & Asian",
  "name": "Korean Chicken Bao",
  "price": 719,
  "veg": false,
  "desc": "Pillowy bao, crispy Korean chicken",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Margherita Pizza",
  "price": 709,
  "veg": true,
  "desc": "Mozzarella, tomato, herbs",
  "image": "/assets/margherita.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Mediterranean Pizza",
  "price": 699,
  "veg": true,
  "desc": "Olives, peppers, jalapeno",
  "image": "/assets/margherita.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Makhani Paneer Tikka Pizza",
  "price": 719,
  "veg": true,
  "desc": "Smoky paneer, makhani sauce",
  "image": "/assets/margherita.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Peri Peri Chicken Pizza",
  "price": 819,
  "veg": false,
  "desc": "Fiery chicken, mozzarella, onion",
  "image": "/assets/margherita.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Chicken Pepperoni Hot Honey",
  "price": 829,
  "veg": false,
  "desc": "Pepperoni with a hot-honey drizzle",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Alfredo Pasta",
  "price": 768,
  "veg": true,
  "desc": "Rich cheese-cream sauce",
  "image": "/assets/pizza-pasta.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Penne Parma Rosa",
  "price": 623,
  "veg": true,
  "desc": "Creamy pink sauce — a reviewer favourite",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Uncover Mac N Cheese",
  "price": 647,
  "veg": true,
  "desc": "Baked, golden, extra cheesy",
  "image": "/assets/pizza-pasta.jpg"
 },
 {
  "category": "Pizza & Pasta",
  "name": "Aglio Olio Peperoncino",
  "price": 623,
  "veg": true,
  "desc": "Olive oil, roasted garlic, chilli flakes",
  "image": "/assets/pizza-pasta.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Uncover Dal Makhani",
  "price": 724,
  "veg": true,
  "desc": "Black lentils simmered overnight",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Kadai Paneer",
  "price": 761,
  "veg": true,
  "desc": "Capsicum, onion, spicy kadai masala",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Paneer Kali Mirch",
  "price": 761,
  "veg": true,
  "desc": "Creamy black-pepper gravy",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Uncover Butter Chicken",
  "price": 869,
  "veg": false,
  "desc": "The signature makhani",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Murg Tikka Nawabi",
  "price": 894,
  "veg": false,
  "desc": "Saffron, cream, royal spices",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Chicken Chettinad",
  "price": 894,
  "veg": false,
  "desc": "Roasted Chettinad spices, curry leaves",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Rogan-e-Josh",
  "price": 966,
  "veg": false,
  "desc": "Slow-braised mutton, red gravy",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Hyderabadi Murgh Dum Biryani",
  "price": 785,
  "veg": false,
  "desc": "Layered basmati, dum-sealed",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Butter Naan",
  "price": 85,
  "veg": true,
  "desc": "Charred, butter-basted",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Garlic Naan",
  "price": 99,
  "veg": true,
  "desc": "Roasted garlic, coriander",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Indian Mains",
  "name": "Uncover Family Naan",
  "price": 135,
  "veg": true,
  "desc": "Colossal, made for tearing and sharing",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Continental",
  "name": "Grilled Fish Lemon Sauce",
  "price": 700,
  "veg": false,
  "desc": "Herbed lemon-butter finish",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Lemon Rosemary Chicken",
  "price": 719,
  "veg": false,
  "desc": "Light, juicy, herb-grilled",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Chicken Ala King",
  "price": 719,
  "veg": false,
  "desc": "Creamy mushroom sauce",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Mushroom Stroganoff",
  "price": 598,
  "veg": true,
  "desc": "Creamy multi-mushroom classic",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Continental",
  "name": "Cottage Cheese Timbale",
  "price": 669,
  "veg": true,
  "desc": "Baked layers, cheese sauce",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Turkish Eggs",
  "price": 579,
  "veg": false,
  "desc": "Hung curd, garlic butter, chilli",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Avocado Smash Toast",
  "price": 467,
  "veg": true,
  "desc": "Smashed avo, chilli flakes",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Continental",
  "name": "Uncover Croissant Sandwich",
  "price": 539,
  "veg": true,
  "desc": "Buttery, flaky, garden-filled",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Platters & Brunch",
  "name": "Tandoori Veg Feast",
  "price": 1049,
  "veg": true,
  "desc": "Paneer, mushroom, broccoli, kebabs",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Platters & Brunch",
  "name": "Tandoori Non-Veg Feast",
  "price": 1199,
  "veg": false,
  "desc": "Tikka, malai, seekh, tandoori chicken",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Platters & Brunch",
  "name": "Macho Nachos",
  "price": 529,
  "veg": true,
  "desc": "Cheese sauce, jalapeno, crunch",
  "image": "/assets/pizza-pasta.jpg"
 },
 {
  "category": "Platters & Brunch",
  "name": "Vada Pao Slider",
  "price": 489,
  "veg": true,
  "desc": "Mumbai street soul, mini bun",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Cold Coffee",
  "price": 329,
  "veg": true,
  "desc": "Chilled, creamy — a known-for",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Brownie Shake",
  "price": 349,
  "veg": true,
  "desc": "Rich, decadent, crowd favourite",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Kit Kat Shake",
  "price": 349,
  "veg": true,
  "desc": "Chocolate-lover territory",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Mango Bubble Tea",
  "price": 389,
  "veg": true,
  "desc": "Tropical, chewy pearls",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Matcha Bubble Tea",
  "price": 389,
  "veg": true,
  "desc": "Refreshing matcha hint",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Blueberry Blast Smoothie",
  "price": 419,
  "veg": true,
  "desc": "Fruity and fresh",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Drinks & Dessert",
  "name": "Brownie with Ice Cream",
  "price": 359,
  "veg": true,
  "desc": "Warm, fudgy, vanilla scoop",
  "image": "/assets/food-spread.jpg"
 },
 {
  "category": "Winter Specials",
  "name": "Murgh Saag + Kalonji Naan",
  "price": 849,
  "veg": false,
  "desc": "Seasonal saag, crisp naan",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Winter Specials",
  "name": "Paneer Da Saag + Makki Roti",
  "price": 659,
  "veg": true,
  "desc": "Punjabi winter on a plate",
  "image": "/assets/thali.jpg"
 },
 {
  "category": "Winter Specials",
  "name": "Mutton Saag Punjabi Style",
  "price": 949,
  "veg": false,
  "desc": "With crispy naan",
  "image": "/assets/thali.jpg"
 }
];
export const CATEGORIES = ['All', ...Array.from(new Set(MENU.map((d) => d.category)))];
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
