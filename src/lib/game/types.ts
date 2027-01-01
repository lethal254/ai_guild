export const ACTIVITY_TYPES = [
  "HOST_SESSION",
  "SHIP_PROJECT",
  "DEMO_PROJECT",
  "ATTEND_SESSION",
  "HELP_PEER_REVIEW",
  "SHARE_WORK",
  "COMPLETE_CHALLENGE",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];
