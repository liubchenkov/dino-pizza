import type { RailwayDeploymentEvent } from "../deployNotifications.schema";

const SHORT_COMMIT_HASH_LENGTH = 7;

export function formatDeployMessage(
  title: string,
  event: RailwayDeploymentEvent,
): string {
  const header = [
    title,
    event.resource.service.name,
    event.resource.environment.name,
  ].join(" · ");

  const commit = [
    event.details.branch,
    event.details.commitHash?.slice(0, SHORT_COMMIT_HASH_LENGTH),
  ]
    .filter(Boolean)
    .join(" @ ");

  const commitSubject = event.details.commitMessage?.split("\n")[0];

  return [header, commit, commitSubject].filter(Boolean).join("\n");
}
