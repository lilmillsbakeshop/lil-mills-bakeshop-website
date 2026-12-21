/**
 * Business content shown across the site.
 *
 * Everything here is PLACEHOLDER content. Replace it with real details when
 * they are ready; components read from this file and contain no business text.
 */
export const site = {
  name: "Lil' Mill's Bakeshop",
  message: "[Coming soon / new ownership message]",
  contactIntro: "[Short intro: have a question or feedback? Reach out.]",

  subscribe: {
    heading: "[Subscribe to get exclusive updates]",
    button: "[Join our mailing list]",
    note: "[Short consent / privacy note]",
  },

  hours: ["[Days and hours]"],

  address: {
    lines: ["[Street address]", "[City, State ZIP]"],
    // Link to a map (e.g. Google Maps) once the real address is known.
    mapUrl: "https://maps.google.com",
  },

  phone: { display: "(555) 555-5555", tel: "+15555555555" },
  email: "hello@example.com",

  social: [
    { label: "Instagram", href: "https://www.instagram.com" },
    { label: "Facebook", href: "https://www.facebook.com" },
  ],

  // External ordering page. Currently the old Cash App pre-order link;
  // confirm with the owner before launch.
  orderUrl: "https://cash.app/$wildrosepreorders",

  // Main navigation, in display order (used by the navbar and mobile menu).
  nav: [
    { label: "Home", to: "/" },
    { label: "Contact", to: "/contact" },
  ],
} as const;
