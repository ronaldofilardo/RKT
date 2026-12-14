import type { CourtZone } from "@/core/scoring/rally.types";

/** Anexa o pique marcado ao rallyDetails (persistência em annotations.rallyDetails.courtZone). */
export function withCourtZone<T extends { courtZone?: CourtZone } | undefined>(
  rallyDetails: T,
  courtZone?: CourtZone,
) {
  if (!courtZone) return rallyDetails;
  return { ...rallyDetails, courtZone };
}
