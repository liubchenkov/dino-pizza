import { vi } from "vitest";

// "server-only" throws outside the react-server condition, which Vitest
// does not set.
vi.mock("server-only", () => ({}));
