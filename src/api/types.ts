// Structure for a single Car object
export interface Car {
  name: string;
  color: string;
  id: number;
}

// Engine start response data structure
export interface EngineResponse {
  velocity: number;
  distance: number;
}

// Data structure for the Winners table
export interface Winner {
  id: number;
  wins: number;
  time: number;
}

// Combined structure to calculate full garage response with pagination headers
export interface GarageFetchResult {
  items: Car[];
  totalCount: number;
}
