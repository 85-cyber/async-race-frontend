import { BASE_URL, PAGINATION_LIMITS } from "../constants";
import type { Winner } from "./types";

interface WinnersFetchResult {
  items: Winner[];
  totalCount: number;
}

/**
 * Fetches winners from server with custom sorting and pagination limits
 */
export const fetchWinnersFromApi = async (
  page: number,
  sort: "id" | "wins" | "time" = "id",
  order: "ASC" | "DESC" = "ASC",
): Promise<WinnersFetchResult> => {
  const url = `${BASE_URL}/winners?_page=${page}&_limit=${PAGINATION_LIMITS.WINNERS_LIMIT}&_sort=${sort}&_order=${order}`;
  const response = await fetch(url);
  const items = (await response.json()) as Winner[];
  const totalCount = Number(response.headers.get("X-Total-Count") ?? "0");

  return { items, totalCount };
};

/**
 * Saves a new race winner or increments their score if they already exist
 */
export const saveOrUpdateWinnerInApi = async (
  id: number,
  time: number,
): Promise<void> => {
  const checkRes = await fetch(`${BASE_URL}/winners/${id}`);

  if (checkRes.status === 404) {
    await fetch(`${BASE_URL}/winners`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, wins: 1, time }),
    });
    return;
  }

  const currentData = (await checkRes.json()) as Winner;
  const newTime = time < currentData.time ? time : currentData.time;

  await fetch(`${BASE_URL}/winners/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wins: currentData.wins + 1, time: newTime }),
  });
};
