import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/remotive.json";
import { normalizeRemotive, type RemotiveResponse } from "./remotive";

const jobs = normalizeRemotive(fixture as RemotiveResponse);

describe("normalizeRemotive", () => {
  it("converte todas as vagas e marca todas como remotas", () => {
    expect(jobs).toHaveLength(fixture.jobs.length);
    for (const job of jobs) {
      expect(job.source).toBe("remotive");
      expect(job.modality).toBe("remoto");
      expect(job.city).toBeNull();
    }
  });

  it("interpreta a data como UTC", () => {
    const [job] = jobs;
    expect(job.publishedAt?.toISOString()).toBe(`${fixture.jobs[0].publication_date}.000Z`);
  });

  it("inclui o local exigido no resumo, sem HTML", () => {
    expect(jobs[0].summary).toMatch(/^Local: /);
    expect(jobs[0].summary).not.toMatch(/<[a-z]/i);
  });

  it("detecta júnior pelo título", () => {
    const [job] = normalizeRemotive({
      jobs: [{ id: 1, url: "https://remotive.com/x", title: "Junior Frontend Developer", company_name: "ACME" }],
    });
    expect(job.level).toBe("junior");
  });
});
