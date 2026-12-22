import { z } from "zod";

export const railwayEventSchema = z.object({
  type: z.string(),
});

export const railwayDeploymentEventSchema = z.object({
  details: z.object({
    status: z.string(),
    branch: z.string().optional(),
    commitHash: z.string().optional(),
    commitMessage: z.string().optional(),
  }),
  resource: z.object({
    environment: z.object({ name: z.string() }),
    service: z.object({ name: z.string() }),
  }),
});

export type RailwayDeploymentEvent = z.infer<
  typeof railwayDeploymentEventSchema
>;
