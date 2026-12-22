import { describe, expect, it } from "vitest";

import type { RailwayDeploymentEvent } from "../deployNotifications.schema";
import { formatDeployMessage } from "./formatDeployMessage";

function deploymentEvent(
  details: RailwayDeploymentEvent["details"],
): RailwayDeploymentEvent {
  return {
    details,
    resource: {
      environment: { name: "production" },
      service: { name: "api" },
    },
  };
}

describe("formatDeployMessage", () => {
  it("formats service, environment, branch, short hash and commit subject", () => {
    const event = deploymentEvent({
      status: "FAILED",
      branch: "main",
      commitHash: "a1b2c3d4e5f6",
      commitMessage: "fix(api): handle retries\n\nLonger body",
    });

    expect(formatDeployMessage("❌ Deploy failed", event)).toBe(
      "❌ Deploy failed · api · production\nmain @ a1b2c3d\nfix(api): handle retries",
    );
  });

  it("leaves out commit lines when the deploy has no commit", () => {
    const event = deploymentEvent({ status: "CRASHED" });

    expect(formatDeployMessage("💥 Deploy crashed", event)).toBe(
      "💥 Deploy crashed · api · production",
    );
  });
});
