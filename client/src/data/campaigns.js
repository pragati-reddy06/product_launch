// Fake campaign data for building the UI before the backend is ready.
// Each object mirrors the shape our API will return later.

export const campaigns = [
  {
    id: 1,
    creator_id: 2,
    creator_name: "Aarav Sharma",
    title: "SmartBottle – Temperature Tracking Water Bottle",
    description:
      "A smart water bottle that tracks water temperature and reminds you to stay hydrated throughout the day. Built-in LED display shows real-time temperature. Made from BPA-free stainless steel with a 12-hour battery life. Perfect for fitness enthusiasts, office workers, and students who forget to drink water.",
    image_url: "https://picsum.photos/seed/smartbottle/600/400",
    launch_price: 1999,
    early_bird_price: 1299,
    target_preorders: 500,
    current_preorders: 342,
    deadline: "2027-02-15",
    status: "live",
    created_at: "2026-11-01",
  },
  {
    id: 2,
    creator_id: 3,
    creator_name: "Priya Patel",
    title: "EcoLunch – Stackable Steel Tiffin with Heating",
    description:
      "A modern take on the classic Indian tiffin. Three stackable stainless steel containers with a built-in USB-C rechargeable heating element. Keep your homemade lunch warm for hours. Leak-proof design, dishwasher safe, and comes with a carrying bag made from recycled fabric.",
    image_url: "https://picsum.photos/seed/ecolunch/600/400",
    launch_price: 2499,
    early_bird_price: 1799,
    target_preorders: 300,
    current_preorders: 301,
    deadline: "2026-12-01",
    status: "funded",
    created_at: "2026-10-15",
  },
  {
    id: 3,
    creator_id: 4,
    creator_name: "Rohan Mehta",
    title: "DeskMat Pro – Wireless Charging Desk Pad",
    description:
      "A premium felt desk mat with built-in wireless charging zones for your phone and earbuds. Anti-slip base, water-resistant top layer, and a minimalist design that fits any workspace. Available in charcoal, navy, and olive green. Charges through most phone cases.",
    image_url: "https://picsum.photos/seed/deskmat/600/400",
    launch_price: 3499,
    early_bird_price: 2499,
    target_preorders: 200,
    current_preorders: 87,
    deadline: "2027-03-01",
    status: "live",
    created_at: "2026-11-10",
  },
  {
    id: 4,
    creator_id: 5,
    creator_name: "Sneha Reddy",
    title: "PocketGarden – Smart Indoor Herb Grower",
    description:
      "Grow fresh basil, coriander, mint, and more right on your kitchen counter. Automated LED grow lights, self-watering system, and a companion app that tells you when to harvest. No soil needed — uses hydroponic pods. Each pod lasts 3-4 months.",
    image_url: "https://picsum.photos/seed/pocketgarden/600/400",
    launch_price: 4999,
    early_bird_price: 3499,
    target_preorders: 150,
    current_preorders: 23,
    deadline: "2026-11-10",
    status: "failed",
    created_at: "2026-09-20",
  },
  {
    id: 5,
    creator_id: 2,
    creator_name: "Aarav Sharma",
    title: "SoundPebble – Tiny Portable White Noise Speaker",
    description:
      "A pebble-sized Bluetooth speaker that plays white noise, rain sounds, and nature loops to help you sleep or focus. 10-hour battery, USB-C charging, clip-on design. Weighs just 30 grams. Ideal for light sleepers, students, and travellers.",
    image_url: "https://picsum.photos/seed/soundpebble/600/400",
    launch_price: 1499,
    early_bird_price: 999,
    target_preorders: 400,
    current_preorders: 178,
    deadline: "2027-01-20",
    status: "live",
    created_at: "2026-11-05",
  },
];

// Fake pre-orders for the Dashboard page (as if user id=1 backed these)
export const myPreorders = [
  {
    id: 1,
    campaign_id: 1,
    campaign_title: "SmartBottle – Temperature Tracking Water Bottle",
    amount: 1299,
    status: "reserved",
    created_at: "2026-11-12",
  },
  {
    id: 2,
    campaign_id: 2,
    campaign_title: "EcoLunch – Stackable Steel Tiffin with Heating",
    amount: 1799,
    status: "paid",
    created_at: "2026-11-14",
  },
];

// Fake "my campaigns" for Dashboard (as if user id=1 created these)
export const myCampaigns = [
  {
    id: 6,
    title: "AirDesk – Portable Laptop Stand",
    status: "pending",
    target_preorders: 250,
    current_preorders: 0,
    deadline: "2027-04-01",
  },
];
