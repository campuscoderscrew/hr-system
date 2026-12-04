import type { Membership, Position, Role, SupervisorRef } from "./types";

// Positions a member currently holds (those with no endDate).
export function currentPositions(member: Membership): Position[] {
  return member.positionHistory.filter((p) => p.endDate === undefined);
}

/**
 * Determines all cyclic supervisor relationships in linear time using Tarjan's
 * Strongly Connected Components Algorithm
 * @param members List of members to check for cycles
 * @returns A list of cycles. Each cycle is another list that contains the
 * member indices that create a cycle
 */
function getCycles(members: Membership[]): number[][] {
  // Maps member email to indices
  const memberEmailToIdx = new Map<string, number>();
  members.forEach((member, i) =>
    member.emails.forEach((email) => {
      memberEmailToIdx.set(email, i);
    }),
  );

  // Graph is close to a tree and will be sparse
  const graph = new Map<number, number[]>();
  members.forEach((member, i) => {
    // Converts all edges into adjacency lists; non-existent emails are ignored
    const edges = currentPositions(member).reduce<number[]>(
      (accum: number[], { supervisor }) => {
        // Positions with no recorded supervisor contribute no edge
        if (supervisor === undefined) return accum;
        const index = memberEmailToIdx.get(supervisor[1]);
        if (index !== undefined) accum.push(index);
        return accum;
      },
      [],
    );

    graph.set(i, edges);
  });

  // Tarjan's algorithm mark any SCC of length 1 as cycles, even if it is not self-referencing
  // Prunes out non-self references
  const sccs = tarjan(graph);
  const cycles = sccs.reduce((acc, path) => {
    // SCC of at least 2 members; definite cycle
    if (path.length > 1) return [...acc, path];

    // Checks if SCC is self-referencing
    const [vertex] = path;
    if (graph.get(vertex)?.includes(vertex)) return [...acc, path];

    return acc;
  }, [] as number[][]);

  return cycles
}

/**
 * Runs Tarjan's Strongly Connected Components (SCC) Algorithm to partition a graph into SCCs.
 * @param graph A hashmap mapping vertices to a list of edges
 * @returns A list of SCCs
 */
function tarjan(graph: Map<number, number[]>): number[][] {
  let index = 0;
  const stack: number[] = [];

  const order = Array(graph.size).fill(-1); // Visit order of node `i`
  const lowest = Array(graph.size).fill(-1); // Minimum number of vertcies reachable from `i`

  // Whether vertex `i` has been visited, though it may not be processed yet
  const visited = Array(graph.size).fill(false);

  // Whether vertex `i` has been processed in the depth-first search
  const processed = Array(graph.size).fill(false);

  // Strongly connect commponents
  const sccs: number[][] = [];

  function strongConnect(vertex: number) {
    order[vertex] = lowest[vertex] = index;
    index++;
    visited[vertex] = true;
    stack.push(vertex);

    const neighbors = graph.get(vertex) ?? [];
    for (const neighbor of neighbors) {
      if (!visited[neighbor]) {
        strongConnect(neighbor);
        lowest[vertex] = Math.min(lowest[vertex], lowest[neighbor]);
      } else if (!processed[neighbor]) {
        lowest[vertex] = Math.min(lowest[vertex], order[neighbor]);
      }
    }

    processed[vertex] = true;
    if (lowest[vertex] === order[vertex]) {
      // Retrieves all vertices of a strongly connected component
      const scc: number[] = [];
      let sccVertex = stack.pop();

      while (sccVertex !== vertex && sccVertex != undefined) {
        scc.push(sccVertex);
        sccVertex = stack.pop();
      }

      sccVertex != undefined && scc.push(sccVertex);
      sccs.push(scc);
    }
  }

  // Tarjan's Algorithm main loop
  for (let vertex = 0; vertex < graph.size; vertex++) {
    if (visited[vertex]) continue;
    strongConnect(vertex);
  }

  return sccs;
}

/**
 * Adds a new member to the system. `member` should be fully constructed before passing in.
 * @param members List of members in the model
 * @param member The member to add
 * @returns The new added member
 */
function addMember(members: Membership[], member: Membership): Membership {
  members.push(member);
  return member;
}

/**
 * Moves a member from their current role to a new role, clearing all previous
 * roles.
 * @param members List of members in the model
 * @param email The email of the member
 * @param newRole The new role to move the member to
 * @param supervisor The supervisor overseeing the new role
 * @returns The member associated with the `email` if they exist and was moved to the role; `null` otherwise
 */
function moveMember(
  members: Membership[],
  email: string,
  newRole: Role,
  supervisor: SupervisorRef,
): Membership | null {
  const member = members.find((member) => member.emails.includes(email));
  if (!member) return null;

  // Close out every position currently held, then open the new one
  const now = new Date();
  currentPositions(member).forEach((position) => {
    position.endDate = now;
  });
  member.positionHistory.push({ role: newRole, startDate: now, supervisor });
  return member;
}

function moveMemberToTeam(
  members: Membership[],
  email: string,
  oldRole: Role,
  newRole: Role,
  supervisor?: SupervisorRef,
): Membership | null {
  const member = members.find((member) => member.emails.includes(email));
  if (!member) return null;

  // Close out only the specified position
  const now = new Date();
  const oldPosition = currentPositions(member).find(
    (position) => position.role === oldRole,
  );
  if (!oldPosition) return null;
  oldPosition.endDate = now;
  member.positionHistory.push({ role: newRole, startDate: now, supervisor });
  return member;
}

/**
 * Adds a new role to a member without removing all existing roles.
 * @param members List of members in the model
 * @param email The email username of the member
 * @param newRole The new role to move the member to
 * @param supervisor The supervisor overseeing the new role
 * @returns The member associated with the `email` if they exist and was added the role; `null` otherwise
 */
function addRole(
  members: Membership[],
  email: string,
  newRole: Role,
  supervisor: SupervisorRef,
): Membership | null {
  const member = members.find((member) => member.emails.includes(email));
  if (!member) return null;

  member.positionHistory.push({
    role: newRole,
    startDate: new Date(),
    supervisor,
  });

  return member;
}

/**
 * Removes a member from the model
 * @param members List of members in the model
 * @param email The email of the member
 * @returns The member associated with the `email` if they exist and was deleted; `null` otherwise
 */
function removeMember(members: Membership[], email: string): Membership | null {
  const memberIndex = members.findIndex((member) =>
    member.emails.includes(email),
  );

  if (memberIndex === -1) return null;

  const member = members.splice(memberIndex, 1)[0];
  return member;
}

interface SupervisorReference {
  member: Membership;
  position: Position;
  kind: "supervisor";
}

/**
 * Audit: every place `email`'s owner is referenced as a supervisor by someone
 * else, across ALL positions (current and historical). Read-only.
 * Matches against every email the owner has, since a ref may carry any of them.
 * @returns The references; `[]` if nobody references them
 */
function findReferencesTo(
  members: Membership[],
  email: string,
): SupervisorReference[] {
  // Resolve the person first so a secondary email still finds every reference
  const target = members.find((member) => member.emails.includes(email));
  const targetEmails = target ? target.emails : [email];

  const references: SupervisorReference[] = [];
  for (const member of members) {
    // A member's reference to themselves is not "someone else"
    if (member === target) continue;
    for (const position of member.positionHistory) {
      if (
        position.supervisor &&
        targetEmails.includes(position.supervisor[1])
      ) {
        references.push({ member, position, kind: "supervisor" });
      }
    }
  }
  return references;
}

/**
 * Removes a member AND cleans up supervisor references to them.
 *
 * Policy (clear current, preserve history):
 * - CURRENT positions that named the removed member as supervisor have their
 *   `supervisor` cleared. We no longer know who supervises that person, and
 *   saying so is more honest than leaving a ref to someone who does not exist.
 * - HISTORICAL positions (those with an endDate) are left untouched. They
 *   record who supervised the role *at the time*; erasing that would falsify
 *   history, and nothing reads ended positions to build the live org.
 * - We deliberately do NOT reassign to the supervisor's supervisor. That would
 *   invent a reporting line HR never approved.
 *
 * Mutates `members` and the affected positions in place, like the other
 * operations. Does not touch `removeMember`, which server/index.ts imports.
 */
function removeMemberDeep(
  members: Membership[],
  email: string,
): {
  removed: Membership | null;
  clearedReferences: number;
  affectedMembers: number;
} {
  // Audit BEFORE removing, while every email of the member still resolves to them
  const references = findReferencesTo(members, email);

  const removed = removeMember(members, email);
  if (!removed) {
    return { removed: null, clearedReferences: 0, affectedMembers: 0 };
  }

  const current = references.filter(
    ({ position }) => position.endDate === undefined,
  );
  current.forEach(({ position }) => {
    delete position.supervisor;
  });

  return {
    removed,
    clearedReferences: current.length,
    affectedMembers: new Set(current.map(({ member }) => member)).size,
  };
}

// Profile fields a member edit may change. `positionHistory` is deliberately
// absent: history is append-only and changes through moveMember / addRole.
type MemberEdits = Partial<
  Pick<Membership, "name" | "emails" | "discord" | "github" | "desiredRoles">
>;

/**
 * Edits a member's profile fields and keeps supervisor references to them in sync.
 *
 * A `SupervisorRef` is a denormalized [name, primary email] copy (see types.ts),
 * so a rename or primary-email change would leave every position naming this
 * member as supervisor pointing at someone who no longer exists. Every such
 * ref is rewritten, historical ones included: unlike a delete, the supervisor
 * is still the same person, so correcting their name does not falsify history.
 *
 * Mutates the member and the affected positions in place, like the other operations.
 * @param members List of members in the model
 * @param email Any email of the member
 * @param edits The fields to change; fields not present are left alone
 * @returns The updated member and how many supervisor refs were rewritten; `null` if no member has `email`
 */
function updateMember(
  members: Membership[],
  email: string,
  edits: MemberEdits,
): { updated: Membership; updatedReferences: number } | null {
  // Prevents empty emails; members with no emails can never be referenced
  if (edits.emails?.length === 0) return null;

  const member = members.find((member) => member.emails.includes(email));
  if (!member) return null;

  // Audit BEFORE editing, while the member's old emails still match their refs
  const references = findReferencesTo(members, email);

  Object.assign(member, edits);
  member.updatedAt = new Date();

  const [name, primaryEmail] = [member.name, member.emails[0]];
  const stale = references.filter(
    ({ position }) =>
      position.supervisor?.[0] !== name ||
      position.supervisor?.[1] !== primaryEmail,
  );
  // A fresh tuple per position, so no two positions share one mutable array
  stale.forEach(({ position }) => {
    position.supervisor = [name, primaryEmail];
  });

  return { updated: member, updatedReferences: stale.length };
}

export {
  getCycles,
  addMember,
  moveMember,
  moveMemberToTeam,
  addRole,
  removeMember,
  findReferencesTo,
  removeMemberDeep,
  updateMember,
};
export type { MemberEdits };
