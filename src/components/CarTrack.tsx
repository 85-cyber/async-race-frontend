import React from "react";
import type { Car } from "../api/types";
import { useAppDispatch, useAppSelector } from "../store";
import {
  startEngineThunk,
  driveModeThunk,
  stopEngineThunk,
  selectCar,
  decrementTotalCount,
  fetchCarsThunk,
} from "../store/garageSlice";
import { deleteCarFromApi } from "../api/carApi";
import { useCarAnimation } from "../hooks/useCarAnimation";

interface CarTrackProps {
  car: Car;
}

export default function CarTrack({ car }: CarTrackProps): React.JSX.Element {
  const dispatch = useAppDispatch();

  // Extract reactive individual engine telemetry statistics from store
  const status = useAppSelector(
    (state) => state.garage.animationStatuses[car.id] ?? "idle",
  );
  const duration = useAppSelector(
    (state) => state.garage.animationDurations[car.id] ?? 0,
  );
  const currentPage = useAppSelector((state) => state.garage.currentPage);
  const animationStatuses = useAppSelector(
    (state) => state.garage.animationStatuses,
  );

  // Check if any car on the current page is actively racing or broken to lock management keys
  const isGlobalRaceActive = Object.values(animationStatuses).some(
    (s) => s === "racing" || s === "broken",
  );

  // Bind the core layouts directly to the custom execution animation hook
  useCarAnimation(car.id, status, duration, car.name);

  // Safely delete the car from API, decrease counters, and immediately refresh the localized layout array slice safely
  const handleDelete = async (): Promise<void> => {
    if (isGlobalRaceActive) return;
    await deleteCarFromApi(car.id);
    dispatch(decrementTotalCount());

    // Explicitly re-trigger data loading routines to make the track vanish instantly from the viewport template
    dispatch(fetchCarsThunk(currentPage));
  };

  // Launch Phase 1 and sequentially execute Phase 2 engine steps for standalone runs
  const handleStartEngine = async (): Promise<void> => {
    const result = await dispatch(startEngineThunk(car.id));
    if (startEngineThunk.fulfilled.match(result)) {
      dispatch(driveModeThunk(car.id));
    }
  };

  // Turn off the engine and reset the vehicle placement back to initial coordinate
  const handleStopEngine = (): void => {
    dispatch(stopEngineThunk(car.id));
  };

  return (
    <div
      className="car-track-row"
      style={{ padding: "10px 0", borderBottom: "2px solid #1f1f3a" }}
    >
      <div
        className="track-lane"
        style={{
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(90deg, #181829 0%, #111122 100%)",
          padding: "10px",
          gap: "20px",
          boxSizing: "border-box",
        }}
      >
        {/* Left Control Sidebar */}
        <div
          className="track-sidebar"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            minWidth: "140px",
          }}
        >
          <div
            className="track-buttons-group"
            style={{ display: "flex", gap: "5px" }}
          >
            <button
              type="button"
              disabled={isGlobalRaceActive}
              onClick={() => dispatch(selectCar(car))}
            >
              SELECT
            </button>
            <button
              type="button"
              disabled={isGlobalRaceActive}
              onClick={handleDelete}
            >
              REMOVE
            </button>
          </div>
          <div
            className="track-buttons-group"
            style={{ display: "flex", gap: "5px" }}
          >
            <button
              type="button"
              disabled={
                status === "racing" || status === "broken" || isGlobalRaceActive
              }
              onClick={handleStartEngine}
            >
              A
            </button>
            <button
              type="button"
              disabled={status === "idle"}
              onClick={handleStopEngine}
            >
              B
            </button>
          </div>
        </div>

        {/* Racing Track Area Container */}
        <div
          className="race-zone"
          style={{
            position: "relative",
            flexGrow: 1,
            height: "45px",
            background: "rgba(10, 10, 20, 0.5)",
            borderLeft: "4px solid #ff0055",
            display: "flex",
            alignItems: "center",
            padding: "0 10px",
            overflow: "hidden",
          }}
        >
          {/* Backdrop Watermark Title Layer */}
          <span
            className="car-name-label"
            style={{
              position: "absolute",
              left: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: "1.2rem",
              fontWeight: 900,
              color: "rgba(255, 255, 255, 0.12)",
              textTransform: "uppercase",
              letterSpacing: "2px",
              pointerEvents: "none",
              whiteSpace: "nowrap",
              zIndex: 1,
            }}
          >
            {car.name}
          </span>

          {/* Target translation wrapper handled directly by useCarAnimation script hooks */}
          <div
            id={`car-track-${car.id}`}
            className="car-visualizer"
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              display: "inline-block",
              willChange: "transform",
              zIndex: 10,
            }}
          >
            <svg
              width="60"
              height="25"
              viewBox="0 0 100 50"
              style={{ fill: car.color }}
            >
              <path
                d="M15 35 Q15 22 30 20 L70 18 Q85 18 90 28 L98 33 Q100 35 95 40 L90 42 L15 42 Z"
                fill={car.color}
              />
              <circle
                cx="30"
                cy="42"
                r="7"
                fill="#111"
                stroke="#3f37c9"
                strokeWidth="2"
              />
              <circle
                cx="75"
                cy="42"
                r="7"
                fill="#111"
                stroke="#3f37c9"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Double-border vertical Cyan Neon FINISH line block */}
          <div
            className="finish-line-indicator"
            style={{
              position: "absolute",
              right: "60px",
              top: 0,
              bottom: 0,
              width: "3px",
              backgroundColor: "#00f0ff",
              boxShadow: "0 0 10px #00f0ff",
              zIndex: 5,
            }}
          />

          {/* Checkerboard finish lane element banner */}
          <div
            className="finish-line-banner"
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "20px",
              background:
                "repeating-conic-gradient(#fff 0% 25%, #000 0% 50%) 50% / 8px 8px",
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
