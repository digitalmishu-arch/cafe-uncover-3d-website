export const site = {
  name: "Cafe Uncover",
  /** WhatsApp number that receives orders, reservations and club messages. */
  whatsapp: "919310431335",
  /**
   * While true: search engines are asked not to index the site and the footer
   * says it is a concept. Set to false once the cafe approves the launch.
   */
  concept: true,
  /** Where photos are fetched from if a local copy fails to load. */
  photoBackup: "https://cafe-uncover-3d.vercel.app/assets/",
};
export const nav = [
  { href: "/menu/", label: "Menu" },
  { href: "/whats-new/", label: "What’s new" },
  { href: "/favourites/", label: "Favourites" },
  { href: "/about/", label: "About" },
  { href: "/reviews/", label: "Reviews" },
  { href: "/find-us/", label: "Find us" },
];
