/** Branch details. Snapshot gathered 25 Dec 2026 from public listings. Confirm with the cafe. */
export type Branch = {
  id: string; short: string; name: string; tag: string; photo: string; photoPos: string; colour: string; blurb: string;
  address: string; hours: string; cost: string; best: string; phone: string; phoneLabel: string;
  /** Online ordering link. Left out where no branch-specific link is known. */
  order?: string;
  facts: string[];
};

export const branches: Branch[] = [
  {
    id: "sector-12", short: "Sector 12", name: "Cafe Uncover, Sector 12", tag: "The flagship",
    photo: "/photos/patio.jpg", photoPos: "30% 50%", colour: "tomato",
    blurb: "The original: brick walls, pink floral corners, a leafy patio and live-music evenings. Three kitchens, and room for pets.",
    address: "Plot 14, Block A, Sector 12, Dwarka, New Delhi 110078",
    hours: "Daily from 12 noon, closing between 10:30 and 11:30 pm", cost: "₹1,300 to ₹1,500 for two",
    best: "Birthdays, family lunches, date nights, pets",
    phone: "+917701936379", phoneLabel: "+91 77019 36379",
    order: "https://www.zomato.com/ncr/cafe-uncover-sector-12-dwarka-new-delhi/order",
    facts: ["Google 4.6 from 7,904 reviews", "Zomato dining 4.4", "Swiggy Dineout 4.6 from 8,188", "District 4.4"],
  },
  {
    id: "sector-13", short: "Sector 13", name: "Uncover, Sector 13", tag: "Open-air",
    photo: "/photos/interior2.jpg", photoPos: "50% 60%", colour: "teal",
    blurb: "The stylised sibling, with open-air seating and the same crowd-pleasers, from honey chilli potato to mac n cheese.",
    address: "Sector 13 Main Road, Dwarka, New Delhi 110078",
    hours: "Daily, 12 noon to 11:30 pm", cost: "Moderate cafe pricing",
    best: "Dates, family gatherings, group hangs",
    phone: "+917701936379", phoneLabel: "+91 77019 36379",
    facts: ["Known for mac n cheese", "Honey chilli potato", "Crispy corn"],
  },
  {
    id: "uncover-avenue", short: "Uncover Avenue", name: "Uncover Avenue and ESAK, Sector 13", tag: "The sister venue",
    photo: "/photos/banner.jpg", photoPos: "50% 60%", colour: "pink",
    blurb: "The newer, grander one near Reliance Mall, home to ESAK: private dining, live entertainment and a premium multi-cuisine table.",
    address: "Near Reliance Mall, Sector 13, Dwarka, New Delhi 110078",
    hours: "Daily, 12 noon to 12:30 am", cost: "₹1,200 to ₹2,100 for two",
    best: "Celebrations, private dining, late evenings",
    phone: "+919654040440", phoneLabel: "+91 96540 40440",
    order: "https://www.zomato.com/ncr/esak-sector-13-dwarka-new-delhi/order",
    facts: ["Avenue on Google 4.2 from 313", "ESAK on Zomato 4.3 from 3,344", "ESAK on Swiggy 4.8 from 1,688"],
  },
];
export const mapLink = (b: Branch) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name}, ${b.address}`)}`;
