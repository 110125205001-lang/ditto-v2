export interface CanvasScreen {
  id: string;
  title: string;
  subtitle?: string;
  type?: "mobile" | "desktop" | "system";
  accentColor?: string;
  items?: {
    type: "metric" | "chart" | "list" | "swatch" | "type" | "hero" | "card";
    label?: string;
    value?: string;
    detail?: string;
    color?: string;
  }[];
  imageUrl?: string;
}

export interface MockProject {
  id: string;
  name: string;
  kind: "app" | "web";
  created_at: string;
  description: string;
  summaryBulletPoints: string[];
  screens: CanvasScreen[];
  coverGradient: { from: string; to: string };
  coverImage?: string;
}

export const MOCK_PROJECTS: Record<string, MockProject> = {
  "example-main-dashboard": {
    id: "example-main-dashboard",
    name: "Main Dashboard",
    kind: "app",
    created_at: "Jul 8, 2026",
    description: "'EcoSync' Mobile App & Design System",
    summaryBulletPoints: [
      "The Veridian Flow Design System: Establishing the sleek, futuristic aesthetic with neon green and electric blue accents.",
      "Main Dashboard: Featuring the dual-resource circular progress widget and interactive appliance toggles.",
      "Usage History: Providing a clear visualization of consumption trends and environmental impact.",
      "Automations: Empowering users to manage smart, energy-saving routines efficiently.",
    ],
    coverGradient: { from: "#10b981", to: "#0284c7" },
    screens: [
      {
        id: "s1",
        title: "Main Dashboard",
        type: "mobile",
        accentColor: "#10b981",
        items: [
          { type: "metric", label: "KWH TODAY", value: "12.4", detail: "240L Water" },
          { type: "metric", label: "Energy Efficiency", value: "88%", detail: "Optimal" },
          {
            type: "list",
            label: "Active Appliances",
            value: "HVAC Current Draw: 1.2 kW | EV Charger: 5.2 kW",
          },
          { type: "card", label: "Peak Saving Window", value: "Schedule Now - Save $42.00/mo" },
        ],
      },
      {
        id: "s2",
        title: "Usage History",
        type: "mobile",
        accentColor: "#06b6d4",
        items: [
          {
            type: "hero",
            label: "WEEKLY INSIGHT",
            value: "Efficiency rose by 12% since last Monday",
          },
          {
            type: "chart",
            label: "7-Day Resource Comparison",
            value: "Avg Daily Energy: 14.2 kWh | Water: 420 L",
          },
          {
            type: "list",
            label: "Top Consumers",
            value: "HVAC System 84.2 kWh | Dishwasher 156 Liters",
          },
        ],
      },
      {
        id: "s3",
        title: "Automations",
        type: "mobile",
        accentColor: "#3b82f6",
        items: [
          {
            type: "card",
            label: "Peak Hours Eco Mode",
            value: "Dims lights & adjusts HVAC when energy demand is highest",
          },
          {
            type: "card",
            label: "Smart Sprinkler",
            value: "Skips watering cycles based on precipitation forecast",
          },
          {
            type: "card",
            label: "EV Scheduled Charging",
            value: "Lowest tariff rates between 12:00 AM and 5:00 AM",
          },
        ],
      },
      {
        id: "s4",
        title: "Veridian Flow Design System",
        type: "system",
        accentColor: "#8b5cf6",
        items: [
          {
            type: "swatch",
            label: "Primary Palette",
            color: "#10b981",
            value: "#10b981 Neon Emerald",
          },
          {
            type: "swatch",
            label: "Secondary Palette",
            color: "#0ea5e9",
            value: "#0ea5e9 Electric Blue",
          },
          {
            type: "type",
            label: "Typography Scale",
            value: "Display: Plus Jakarta Sans / Headline 32px / Body 16px",
          },
        ],
      },
    ],
  },
  "example-home-lookbook": {
    id: "example-home-lookbook",
    name: "Home Lookbook",
    kind: "web",
    created_at: "Jul 14, 2026",
    description: "The Winter Anthology Editorial & Lookbook",
    summaryBulletPoints: [
      "Editorial Cover: High-contrast typography with warm muted beige tones.",
      "Curated Spaces: Minimalist interior design showpieces and furniture collections.",
      "Shop the Look: Interactive hotspot tagging for architectural home products.",
    ],
    coverGradient: { from: "#d97706", to: "#78350f" },
    screens: [
      {
        id: "hl1",
        title: "Editorial Cover",
        type: "desktop",
        accentColor: "#d97706",
        items: [
          {
            type: "hero",
            label: "THE WINTER ANTHOLOGY",
            value: "Tactile Minimalism for Modern Living",
          },
          {
            type: "card",
            label: "Shop the Collection",
            value: "Architectural Furniture & Warm Lighting",
          },
        ],
      },
      {
        id: "hl2",
        title: "Curated Living Room",
        type: "desktop",
        accentColor: "#b45309",
        items: [
          {
            type: "list",
            label: "FEATURED PIECES",
            value: "Travertine Coffee Table | Bouclé Lounge Chair | Ceramic Vessel",
          },
        ],
      },
    ],
  },
  "example-vertical-feed": {
    id: "example-vertical-feed",
    name: "Vertical Feed",
    kind: "app",
    created_at: "Jul 2, 2026",
    description: "Neon Dreams Cyberpunk Media Feed",
    summaryBulletPoints: [
      "Infinite Cyber Feed: Immersive vertical media viewer with glassmorphic controls.",
      "Audio Synthesizer: Ambient generative soundscapes paired with visual tracks.",
      "Social Interactions: Like, remix, and prompt modification buttons.",
    ],
    coverGradient: { from: "#ec4899", to: "#8b5cf6" },
    screens: [
      {
        id: "vf1",
        title: "Cyber Stream",
        type: "mobile",
        accentColor: "#ec4899",
        items: [
          { type: "hero", label: "NEON DREAMS", value: "Episode 04: Tokyo Rain Synthesis" },
          { type: "metric", label: "LIVE AUDIENCE", value: "14.8K", detail: "98% Positive Vibe" },
        ],
      },
    ],
  },
  "example-dashboard": {
    id: "example-dashboard",
    name: "Dashboard",
    kind: "web",
    created_at: "Jul 10, 2026",
    description: "Clean Analytics & KPI Overview",
    summaryBulletPoints: [
      "Executive Overview: Real-time revenue, churn rate, and active subscriber metrics.",
      "Cohort Analysis: Weekly user retention graphs with custom filter controls.",
    ],
    coverGradient: { from: "#6366f1", to: "#a855f7" },
    screens: [
      {
        id: "db1",
        title: "Analytics Overview",
        type: "desktop",
        accentColor: "#6366f1",
        items: [
          {
            type: "metric",
            label: "MONTHLY REVENUE",
            value: "$128,450",
            detail: "+18.4% vs last month",
          },
          { type: "chart", label: "Active Users Growth", value: "42,800 Monthly Active Users" },
        ],
      },
    ],
  },
  "example-fleet-admin": {
    id: "example-fleet-admin",
    name: "Fleet Admin Dashboard",
    kind: "web",
    created_at: "Jul 21, 2026",
    description: "Autonomous Vehicle Logistics & Telemetry",
    summaryBulletPoints: [
      "Global Telemetry Map: Live tracking of 120+ electric delivery vans.",
      "Battery Health Monitor: Predictive maintenance alerts and rapid charging queues.",
    ],
    coverGradient: { from: "#0284c7", to: "#0d9488" },
    screens: [
      {
        id: "fa1",
        title: "Fleet Telemetry",
        type: "desktop",
        accentColor: "#0284c7",
        items: [
          {
            type: "metric",
            label: "ACTIVE VEHICLES",
            value: "114 / 120",
            detail: "95% Fleet Utilization",
          },
          {
            type: "card",
            label: "Dispatch Optimization",
            value: "Autonomous Routing Saved 340 Hrs This Week",
          },
        ],
      },
    ],
  },
  "inspiration-lumio": {
    id: "inspiration-lumio",
    name: "Lumio Landing Page",
    kind: "web",
    created_at: "Aug 1, 2026",
    description: "Team Collaboration & Workspace Landing Page",
    summaryBulletPoints: [
      "Hero Section: 'Bring every team into focus' high-impact bold typography.",
      "Interactive Product Demo: Real-time multiplayer canvas preview with live cursor trackers.",
      "Feature Breakdown: Seamless integrations with Github, Figma, and Notion.",
    ],
    coverGradient: { from: "#ea580c", to: "#7c2d12" },
    screens: [
      {
        id: "lum1",
        title: "Lumio Hero",
        type: "desktop",
        accentColor: "#ea580c",
        items: [
          { type: "hero", label: "LUMIO WORKSPACE", value: "Bring every team into focus" },
          {
            type: "card",
            label: "Start Free Trial",
            value: "No credit card required • Instant setup",
          },
        ],
      },
    ],
  },
  "inspiration-studio-portfolio": {
    id: "inspiration-studio-portfolio",
    name: "Studio Agency Portfolio",
    kind: "web",
    created_at: "Aug 5, 2026",
    description: "Paris High Fashion & Luxury Brand Archives",
    summaryBulletPoints: [
      "Visual Identity Archives: Comprehensive grid displaying 12 luxury campaigns.",
      "Loewe Campaign Showpiece: Dark theme editorial layout with refined typography.",
      "Interactive Grid Matrix: Multi-board layout with Archives 1, Refined Portfolio, and Tight Layouts.",
    ],
    coverGradient: { from: "#1e1b4b", to: "#311b92" },
    screens: [
      {
        id: "sp1",
        title: "Loewe Identity",
        type: "desktop",
        accentColor: "#a855f7",
        items: [
          {
            type: "hero",
            label: "PARIS FASHION HOUSE LOEWE",
            value: "Visual identity & campaign direction",
          },
          {
            type: "list",
            label: "ALL PROJECTS (12)",
            value: "Creative Portfolio • Refined Archives • Tight Layout",
          },
        ],
      },
      {
        id: "sp2",
        title: "Archives Gallery",
        type: "desktop",
        accentColor: "#6366f1",
        items: [
          {
            type: "card",
            label: "Archive Board 01",
            value: "High contrast photography & typographic grid",
          },
        ],
      },
    ],
  },
  "inspiration-h612": {
    id: "inspiration-h612",
    name: "H612 Landing Page",
    kind: "web",
    created_at: "Aug 8, 2026",
    description: "Modern Era Design Masterclass",
    summaryBulletPoints: [
      "Masterclass Hero: 'Master the Art of Minimalist Design in the Modern Era'.",
      "Curriculum Modules: Deep dive into typography, spatial rhythm, and tactile UI.",
    ],
    coverGradient: { from: "#15803d", to: "#14532d" },
    screens: [
      {
        id: "h61",
        title: "H612 Hero",
        type: "desktop",
        accentColor: "#22c55e",
        items: [
          {
            type: "hero",
            label: "DESIGN MASTERCLASS",
            value: "Master the Art of Minimalist Design in the Modern Era",
          },
          {
            type: "card",
            label: "Enroll Now",
            value: "Includes 40+ interactive Figma & Ditto canvas modules",
          },
        ],
      },
    ],
  },
  "inspiration-auralis": {
    id: "inspiration-auralis",
    name: "Auralis Dashboard",
    kind: "web",
    created_at: "Aug 10, 2026",
    description: "AI Voice & Audio Intelligence Studio",
    summaryBulletPoints: [
      "Audio Intelligence: 'Making digital experiences sound human'.",
      "Voice Cloning & TTS: Real-time neural voice generation studio.",
    ],
    coverGradient: { from: "#38bdf8", to: "#6366f1" },
    screens: [
      {
        id: "aur1",
        title: "Auralis Studio",
        type: "desktop",
        accentColor: "#38bdf8",
        items: [
          { type: "hero", label: "AURALIS AUDIO", value: "Making digital experiences sound human" },
          { type: "metric", label: "LATENCY", value: "120ms", detail: "Neural Streaming Active" },
        ],
      },
    ],
  },
  "inspiration-horizon": {
    id: "inspiration-horizon",
    name: "Horizon SaaS",
    kind: "web",
    created_at: "Aug 11, 2026",
    description: "Next-Gen AI Application Canvas",
    summaryBulletPoints: [
      "Horizon Engine: Build high-speed AI native web applications.",
      "Live Collaboration: Multi-user state synchronization and instant deployment.",
    ],
    coverGradient: { from: "#94a3b8", to: "#475569" },
    screens: [
      {
        id: "hz1",
        title: "Horizon Canvas",
        type: "desktop",
        accentColor: "#cbd5e1",
        items: [
          { type: "hero", label: "HORIZON AI", value: "Build with intelligent canvas layers" },
          { type: "card", label: "Deploy to Cloud", value: "1-Click production launch" },
        ],
      },
    ],
  },
};
