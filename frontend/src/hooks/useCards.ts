import useSWR from "swr";
import { fetchCards } from "../api/cards";
import type { Card } from "../types/types";

export const CARDS_KEY = "/api/cards";

// One shared SWR key, so the list, the sidebar counts and the progress page stay in sync.
export function useCards() {
  return useSWR<Card[]>(CARDS_KEY, fetchCards);
}
