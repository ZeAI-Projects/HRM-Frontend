import halloweenPartyPoster from "../assets/halloween-party.png";

export const MOCK_ANNOUNCEMENTS = [
  {
    id: "hr-policy-update",
    author: "HR Team",
    department: "Human Resources",
    date: "2026-11-02",
    title: "HR Policy Update",
    description:
      "Please note the revised leave and attendance policy is effective from 1 Dec 2026. Review the updated guidelines in the policy portal and acknowledge before month end. Reach out to HR for any clarifications.",
  },
  {
    id: "halloween-celebration",
    author: "HR Team",
    department: "Human Resources",
    date: "2026-11-02",
    title: "Halloween Celebration — You're Invited!",
    description:
      "Get ready for an afternoon of costumes, treats and spooky fun with the whole team. Costumes are welcome — bring your family-friendly spooky spirit!",
    details: ["3:00 PM – 6:00 PM, Saturday, October 31", "Main Courtyard"],
    image: halloweenPartyPoster,
    imageAlt: "Halloween party invitation poster",
  },
];

export function filterAnnouncements(announcements, filters = {}) {
  return announcements.filter(
    ({ date }) =>
      (!filters.startDate || date >= filters.startDate) &&
      (!filters.endDate || date <= filters.endDate),
  );
}
