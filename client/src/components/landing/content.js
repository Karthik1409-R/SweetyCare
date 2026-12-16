import {
  BarChart3,
  Clock3,
  Droplet,
  History,
  LayoutDashboard,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

export const sectionLinks = [
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Benefits", href: "#benefits" },
];

export const features = [
  {
    icon: Droplet,
    title: "Daily Glucose Tracking",
    description: "Record glucose readings and maintain your daily history in one organized place.",
  },
  {
    icon: Clock3,
    title: "Four Daily Reading Slots",
    description: "Track morning fasting, after breakfast, after lunch and after dinner.",
  },
  {
    icon: LayoutDashboard,
    title: "Smart Dashboard",
    description: "Get an organized overview of your glucose readings and recent activity.",
  },
  {
    icon: BarChart3,
    title: "Detailed Reports",
    description: "Review daily summaries and weekly or monthly trends from your account.",
  },
  {
    icon: History,
    title: "Reading History",
    description: "Review, filter and manage previous glucose records by date and time slot.",
  },
  {
    icon: ShieldCheck,
    title: "Secure User Accounts",
    description: "Keep personal health records private with account-based access controls.",
  },
];

export const steps = [
  {
    number: "01",
    icon: LockKeyhole,
    title: "Create Your Account",
    description: "Sign up securely with your name, email and password to get started.",
  },
  {
    number: "02",
    icon: Droplet,
    title: "Record Your Readings",
    description: "Add glucose values for the four daily reading slots.",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Understand Your Progress",
    description: "Review your readings, statistics and reports in one place.",
  },
];

export const benefits = [
  "An easy and intuitive tracking experience",
  "Organized glucose records",
  "Four structured daily reading slots",
  "Clear reports and statistics",
  "Private, personal account access",
  "Convenient reading history",
];
