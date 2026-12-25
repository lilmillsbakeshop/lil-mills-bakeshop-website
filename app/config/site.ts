/**
 * Business content shown across the site.
 *
 * Everything here is PLACEHOLDER content. Replace it with real details when
 * they are ready; components read from this file and contain no business text.
 */
export const site = {
  name: "Lil Mills Bakeshop",
  message: "[Welcome Message Placeholder]",
  contactIntro:
    "Have a question or feedback? Feel free to reach out to us, and we'll be delighted to assist you.",

  subscribe: {
    heading: "Join Our Mailing List",
    intro:
      "Stay in the loop! Be the first to know about new flavors, events, and bakeshop news!",
    button: "Join",
    // Optional small print under the form (e.g. "Unsubscribe anytime."). Nothing renders while this is null.
    fineprint: null as string | null,
  },

  // One entry per day (or range of days), in display order.
  hours: [
    { day: "Monday", hours: "Closed" },
    { day: "Tuesday", hours: "Closed" },
    { day: "Wednesday", hours: "8am - 3pm" },
    { day: "Thursday", hours: "8am - 3pm" },
    { day: "Friday", hours: "8am - 3pm" },
    { day: "Saturday", hours: "8am - 3pm" },
    { day: "Sunday", hours: "8am - 3pm" },
  ],

  address: {
    lines: ["119 E Boulder St", "Colorado Springs, CO 80903"],
    // Link to a map (e.g. Google Maps) once the real address is known.
    mapUrl: "https://maps.app.goo.gl/XtA4yt56C3C8XqXv9",
  },

  phone: { display: "(719) 357-2925", tel: "+17193572925" },
  email: "info@lilmillsbakeshop.com",

  social: [
    { label: "Instagram", href: "https://www.instagram.com" },
    { label: "Facebook", href: "https://www.facebook.com" },
  ],

  // External ordering page. PLACEHOLDER: must be replaced with an ordering
  // page that carries only the Lil' Mill's brand before launch.
  orderUrl: "https://example.com/order",

  // Text for the error page (root ErrorBoundary). Keyed by HTTP status;
  // `fallback` covers everything else, including unexpected crashes.
  errors: {
    homeLink: "Back to home",
    429: {
      title: "Too many attempts",
      body: "We've received a lot of requests from your connection. Please wait a few minutes and try again.",
    },
    404: {
      title: "Page not found",
      body: "We couldn't find the page you were looking for.",
    },
    fallback: {
      title: "Something went wrong",
      body: "Sorry about that. Please try again in a moment.",
    },
  },

  // Main navigation, in display order (used by the navbar and mobile menu).
  nav: [
    { label: "Home", to: "/" },
    { label: "Contact", to: "/contact" },
  ],
} as const;
