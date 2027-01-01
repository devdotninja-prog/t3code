import { EnvironmentId, ProjectId } from "@t3tools/contracts/baseSchemas";
import { describe, expect, it } from "vite-plus/test";

import { projectKey } from "./entities.ts";
import { buildProjectSpaces } from "./projectSpaces.ts";

const ref = (environment: string, project: string) => ({
  environmentId: EnvironmentId.make(environment),
  projectId: ProjectId.make(project),
});

describe("buildProjectSpaces", () => {
  it("joins a space named with different case on two machines and leaves out other projects", () => {
    const api = [ref("laptop", "api"), ref("desktop", "api")];
    const site = [ref("desktop", "site")];
    const blog = [ref("laptop", "blog")];
    const spaces = buildProjectSpaces(
      [api, site, blog],
      (group) => group,
      new Map([
        [projectKey(api[0]!), "Work"],
        [projectKey(api[1]!), "Work"],
        [projectKey(site[0]!), "work"],
      ]),
    );
    expect(spaces).toEqual([{ key: "space:work", name: "Work", groups: [api, site] }]);
  });
});
