import type { Membership, Position } from "./types";

type SerializedPosition = Omit<Position, "startDate" | "endDate"> & {
  startDate: string;
  endDate?: string;
};

type SerializedMember = Omit<Membership, "positionHistory" | "joinDate" | "createdAt" | "updatedAt"> & {
  positionHistory: SerializedPosition[];
  joinDate?: string;
  createdAt?: string;
  updatedAt?: string;
};

export function reviveMember(raw: unknown): Membership {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Expected a member object");
  }

  const member = raw as SerializedMember;
  const name = member.name ?? member.emails?.[0] ?? "unknown member";
  if (!Array.isArray(member.positionHistory)) {
    throw new Error(`Member ${name}: expected a positionHistory array`);
  }

  function reviveDate(value: unknown, field: string): Date {
    if (typeof value === "string") {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return date;
    }
    throw new Error(`Member ${name}: invalid date in ${field}`);
  }

  // Keep these conversions in sync with date fields added to Membership or Position.
  const { joinDate, createdAt, updatedAt, positionHistory, ...details } = member;
  return {
    ...details,
    ...(joinDate === undefined ? {} : { joinDate: reviveDate(joinDate, "joinDate") }),
    ...(createdAt === undefined ? {} : { createdAt: reviveDate(createdAt, "createdAt") }),
    ...(updatedAt === undefined ? {} : { updatedAt: reviveDate(updatedAt, "updatedAt") }),
    positionHistory: positionHistory.map(({ startDate, endDate, ...position }, index) => ({
      ...position,
      startDate: reviveDate(startDate, `positionHistory[${index}].startDate`),
      ...(endDate === undefined ? {} : {
        endDate: reviveDate(endDate, `positionHistory[${index}].endDate`),
      }),
    })),
  };
}

export function reviveMembers(raw: unknown): Membership[] {
  if (!Array.isArray(raw)) throw new Error("Expected an array of members");
  return raw.map(reviveMember);
}
