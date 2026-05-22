import { BASE_URL, PAGINATION_LIMITS } from "../constants";
import type { Car, GarageFetchResult } from "./types";

/**
 * Fetches cars for the current page with total count from headers
 */
export const fetchCarsFromApi = async (
  page: number,
): Promise<GarageFetchResult> => {
  const url = `${BASE_URL}/garage?_page=${page}&_limit=${PAGINATION_LIMITS.GARAGE_LIMIT}`;
  const response = await fetch(url);
  const items = (await response.json()) as Car[];
  const totalCount = Number(response.headers.get("X-Total-Count") ?? "0");

  return { items, totalCount };
};

/**
 * Creates a new car inside the garage
 */
export const createCarInApi = async (car: Omit<Car, "id">): Promise<Car> => {
  const url = `${BASE_URL}/garage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(car),
  });
  return (await response.json()) as Car;
};

/**
 * Updates an existing car's name and color
 */
export const updateCarInApi = async (
  id: number,
  car: Omit<Car, "id">,
): Promise<Car> => {
  const url = `${BASE_URL}/garage/${id}`;
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(car),
  });
  return (await response.json()) as Car;
};

/**
 * Deletes a car from the backend server database
 */
export const deleteCarFromApi = async (id: number): Promise<void> => {
  const url = `${BASE_URL}/garage/${id}`;
  await fetch(url, { method: "DELETE" });
};

/**
 * Fetches a single car's data by its unique ID
 */
export const fetchCarFromApi = async (id: number): Promise<Car> => {
  const url = `${BASE_URL}/garage/${id}`;
  const response = await fetch(url);
  return (await response.json()) as Car;
};
