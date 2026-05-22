import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Car } from "../api/types";
import { BASE_URL, ENGINE_STATUS, HTTP_STATUS_CODES } from "../constants";
import { fetchCarsFromApi } from "../api/carApi";

// Define strict types for car engine animation states
export type AnimationStatus = "idle" | "racing" | "broken" | "finished";

interface GarageState {
  cars: Car[];
  totalCount: number;
  currentPage: number;
  selectedCar: Car | null;
  animationStatuses: Record<number, AnimationStatus>;
  animationDurations: Record<number, number>;
  raceWinner: { name: string; time: number } | null;
  // State elements to persist the winners view state across view switches
  winnersPage: number;
  winnersSortField: "wins" | "time";
  winnersSortOrder: "ASC" | "DESC";
}

const initialState: GarageState = {
  cars: [],
  totalCount: 0,
  currentPage: 1,
  selectedCar: null,
  animationStatuses: {},
  animationDurations: {},
  raceWinner: null,
  // Initial settings matching table view specifications
  winnersPage: 1,
  winnersSortField: "wins",
  winnersSortOrder: "DESC",
};

// Async thunk to fetch cars and update pagination data safely
export const fetchCarsThunk = createAsyncThunk(
  "garage/fetchCars",
  async (page: number) => {
    const data = await fetchCarsFromApi(page);
    return { ...data, page };
  },
);

// Phase 1: Start the engine to instantly retrieve velocity and distance data
export const startEngineThunk = createAsyncThunk(
  "garage/startEngine",
  async (id: number) => {
    const url = `${BASE_URL}/engine?id=${id}&status=${ENGINE_STATUS.STARTED}`;
    const res = await fetch(url, { method: "PATCH" });
    const data = await res.json();
    const duration = data.distance / data.velocity;
    return { id, duration };
  },
);

// Phase 2: Switch to drive mode and listen for the server response (handling potential 500 errors)
export const driveModeThunk = createAsyncThunk(
  "garage/driveMode",
  async (id: number, { rejectWithValue }) => {
    try {
      const url = `${BASE_URL}/engine?id=${id}&status=${ENGINE_STATUS.DRIVE}`;
      const res = await fetch(url, { method: "PATCH" });

      if (res.status === HTTP_STATUS_CODES.STATUS_INTERNAL_ERROR) {
        return rejectWithValue(id);
      }
      return id;
    } catch {
      return rejectWithValue(id);
    }
  },
);

// Stop engine and return the car back to the starting line
export const stopEngineThunk = createAsyncThunk(
  "garage/stopEngine",
  async (id: number) => {
    const url = `${BASE_URL}/engine?id=${id}&status=${ENGINE_STATUS.STOPPED}`;
    await fetch(url, { method: "PATCH" });
    return id;
  },
);

export const garageSlice = createSlice({
  name: "garage",
  initialState,
  reducers: {
    selectCar: (state, action: PayloadAction<Car | null>) => {
      state.selectedCar = action.payload;
    },
    resetCarAnimation: (state, action: PayloadAction<number>) => {
      state.animationStatuses[action.payload] = "idle";
      state.animationDurations[action.payload] = 0;
    },
    setRaceWinner: (
      state,
      action: PayloadAction<{ name: string; time: number } | null>,
    ) => {
      state.raceWinner = action.payload;
    },
    // Safe tracker modifier to reduce the total score metrics without moving current view bounds
    decrementTotalCount: (state) => {
      state.totalCount -= 1;
    },
    // Set the persistent active page index for the winners log table
    setWinnersPage: (state, action: PayloadAction<number>) => {
      state.winnersPage = action.payload;
    },
    // Set the persistent query sorting vectors for server-side processing
    setWinnersSort: (
      state,
      action: PayloadAction<{ field: "wins" | "time"; order: "ASC" | "DESC" }>,
    ) => {
      state.winnersSortField = action.payload.field;
      state.winnersSortOrder = action.payload.order;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCarsThunk.fulfilled, (state, action) => {
        state.cars = action.payload.items;
        state.totalCount = action.payload.totalCount;
        state.currentPage = action.payload.page;
      })
      // Triggered when engine starts successfully
      .addCase(startEngineThunk.fulfilled, (state, action) => {
        const { id, duration } = action.payload;
        state.animationStatuses[id] = "racing";
        state.animationDurations[id] = duration;
      })
      // Triggered when the car successfully reaches the finish line
      .addCase(driveModeThunk.fulfilled, (state, action) => {
        const id = action.payload;
        if (state.animationStatuses[id] === "racing") {
          state.animationStatuses[id] = "finished";
        }
      })
      // Triggered if engine breaks down (HTTP 500 Error)
      .addCase(driveModeThunk.rejected, (state, action) => {
        const id = action.payload as number;
        if (state.animationStatuses[id] === "racing") {
          state.animationStatuses[id] = "broken";
        }
      })
      // Triggered when engine is stopped and reset
      .addCase(stopEngineThunk.fulfilled, (state, action) => {
        const id = action.payload;
        state.animationStatuses[id] = "idle";
        state.animationDurations[id] = 0;
      });
  },
});

export const {
  selectCar,
  resetCarAnimation,
  setRaceWinner,
  decrementTotalCount,
  setWinnersPage,
  setWinnersSort,
} = garageSlice.actions;
export default garageSlice.reducer;
