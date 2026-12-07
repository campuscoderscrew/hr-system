import { expect, test } from "vitest";
import { currentPositions } from "./operations";
import { reviveMember, reviveMembers } from "./serialization";
import { makeMember } from "./testing/fixtures";

test("revives all member and position dates through a JSON round trip", () => {
  const date = new Date("2026-11-02T00:00:00Z");
  const member = makeMember({ joinDate: date, createdAt: date, updatedAt: date });
  const raw: unknown = JSON.parse(JSON.stringify(member));
  const revived = reviveMember(raw);

  expect(revived.joinDate).toBeInstanceOf(Date);
  expect(revived.createdAt).toBeInstanceOf(Date);
  expect(revived.updatedAt).toBeInstanceOf(Date);
  for (const position of revived.positionHistory) {
    expect(position.startDate).toBeInstanceOf(Date);
  }
  expect(revived.positionHistory[2].endDate).toBeInstanceOf(Date);
  expect(currentPositions(revived)).toHaveLength(currentPositions(member).length);
  expect(reviveMembers([raw])).toStrictEqual([member]);
});

test("identifies the member and field when a date is malformed", () => {
  const member = makeMember({ name: "Alex" });
  const raw = { ...member, positionHistory: [{ startDate: "invalid" }] };

  expect(() => reviveMember(raw)).toThrow("Member Alex: invalid date in positionHistory[0].startDate");
});
