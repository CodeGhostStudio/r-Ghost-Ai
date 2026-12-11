// Security rules verification test suite (for @firebase/rules-unit-testing)
// Covers all 12 Dirty Dozen attack vectors defined in security_spec.md.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read/write on appConfig and user collections', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified admin email spoofing on /appConfig/default', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Cross-tenant read/list on /users/u1/chats by u2', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection (isAdmin: true) on Persona create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Owner spoofing (ownerId: u2) inside /users/u1 path', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Self-assigned admin escalation on /admins/u2', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Document ID poisoning (>128 chars or invalid chars)', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client timestamp forgery (createdAt != request.time)', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Immortal field mutation (ownerId or createdAt on update)', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Orphaned message creation when parent chat does not exist', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded structuralRules array (>20) or oversized systemInstruction (>8000)', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Value poisoning on persona update (invalid conciseness type or >100)', expected: 'PERMISSION_DENIED' },
] as const;
