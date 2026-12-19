import Application from "./models/Application.js";
import { applicationSchema, dayOffset } from "../shared/application.js";

export async function seedIfEmpty() {
  if (await Application.exists({})) return 0;
  const rows = [
    [
      "Stripe",
      "Frontend Developer Intern",
      "Bengaluru",
      "₹45,000/mo",
      -8,
      1,
      "Assessment",
      "https://stripe.com/jobs",
      "Complete the coding assessment.",
    ],
    [
      "Notion",
      "Product Design Intern",
      "Remote",
      "₹35,000/mo",
      null,
      3,
      "Saved",
      "https://www.notion.com/careers",
      "Attach a portfolio with two case studies.",
    ],
    [
      "Spotify",
      "Backend Engineer Intern",
      "Mumbai",
      "₹50,000/mo",
      -12,
      6,
      "Interview",
      "https://www.lifeatspotify.com/jobs",
      "Review API design and database indexing.",
    ],
    [
      "Figma",
      "Software Engineer Intern",
      "Remote",
      "₹40,000/mo",
      -3,
      10,
      "Applied",
      "https://www.figma.com/careers/",
      "Applied through the careers page.",
    ],
    [
      "Dropbox",
      "Full Stack Developer Intern",
      "Hyderabad",
      "₹42,000/mo",
      -17,
      14,
      "Offer",
      "https://jobs.dropbox.com/",
      "Confirm the start date before accepting.",
    ],
  ];
  await Application.insertMany(
    rows.map(
      ([
        company,
        role,
        location,
        stipend,
        applied,
        days,
        status,
        link,
        notes,
      ]) =>
        applicationSchema.parse({
          company,
          role,
          location,
          stipend,
          appliedDate: applied === null ? "" : dayOffset(applied),
          deadline: dayOffset(days),
          status,
          link,
          notes,
        }),
    ),
  );
  return rows.length;
}
