import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchCarsThunk } from "../store/garageSlice";
import GarageControls from "./GarageControls";
import CarTrack from "./CarTrack.tsx";
import WinnerBanner from "./WinnerBanner.tsx";
import { PAGINATION_LIMITS } from "../constants";

export default function GarageView(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const { cars, totalCount, currentPage } = useAppSelector(
    (state) => state.garage,
  );

  // Secure strict integer conversion for layout boundary check parameters
  const totalPages =
    Math.ceil(Number(totalCount) / Number(PAGINATION_LIMITS.GARAGE_LIMIT)) || 1;
  const activePage = Number(currentPage);

  // Dedicated clean effect to fetch data ONLY when the active page index mutates
  useEffect(() => {
    dispatch(fetchCarsThunk(activePage));
  }, [activePage, dispatch]);

  // STRICT REQUIREMENT: Automatically switches to the previous page if the last car on the active page is deleted
  useEffect(() => {
    if (cars.length === 0 && activePage > 1) {
      dispatch(fetchCarsThunk(activePage - 1));
    }
  }, [cars, activePage, dispatch]);

  // Handle forward navigation step based on custom looping logic constraints
  const handleNextPage = (): void => {
    // If we are currently standing on the first page, throw user directly to the final layout boundary
    if (activePage === 1) {
      dispatch(fetchCarsThunk(totalPages));
    } else if (activePage >= totalPages) {
      // Loop seamlessly back to initial page step index
      dispatch(fetchCarsThunk(1));
    } else {
      dispatch(fetchCarsThunk(activePage + 1));
    }
  };

  // Handle backward navigation step based on custom looping logic constraints
  const handlePrevPage = (): void => {
    // Force strict evaluation to loop straight back to page #1 if we are at or past total maximum pages bounds
    if (activePage >= totalPages || cars.length === 0) {
      dispatch(fetchCarsThunk(1));
    } else if (activePage <= 1) {
      // Loop seamlessly straight to extreme maximum page layout threshold bounds
      dispatch(fetchCarsThunk(totalPages));
    } else {
      dispatch(fetchCarsThunk(activePage - 1));
    }
  };

  return (
    <div className="garage-view-container">
      {/* Render the transparent neon banner strictly inside the Garage component scope */}
      <WinnerBanner />

      <GarageControls />

      <div className="garage-status-bar">
        <h3>
          Cars in Garage: <span className="badge">{totalCount}</span>
        </h3>
      </div>

      {/* Embedded stabilization rule height limits logic layer directly into container props */}
      <div
        className="tracks-list"
        style={{ display: "flex", flexDirection: "column", minHeight: "490px" }}
      >
        {cars.length === 0 ? (
          <div
            className="empty-garage-message"
            style={{
              color: "#a1a1aa",
              fontFamily: "monospace",
              fontSize: "14px",
              padding: "40px 20px",
              textAlign: "center",
            }}
          >
            {totalCount === 0
              ? "📭 Your garage is currently empty. Click 'Generate 100 Cars' to start the competition!"
              : "🏁 This page is empty. Use the navigation arrows below to return to the active racing grid tracks!"}
          </div>
        ) : (
          cars.map((car) => (
            <CarTrack key={`${car.id}-${car.color}`} car={car} />
          ))
        )}
      </div>

      {/* Clean compact arrow navigation bar with centered current position indicators */}
      <div
        className="pagination-footer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "25px",
          marginTop: "20px",
        }}
      >
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={totalCount === 0}
          style={{ fontSize: "18px", padding: "6px 16px", cursor: "pointer" }}
        >
          ◀
        </button>

        {/* Centered active page layout token displaying strictly the uppercase title configuration */}
        <span
          style={{
            fontFamily: "monospace",
            fontWeight: "bold",
            fontSize: "14px",
            color: "#00f0ff",
            textShadow: "0 0 8px #00f0ff",
            letterSpacing: "2px",
            textTransform: "uppercase",
          }}
        >
          PAGE {activePage}
        </span>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={totalCount === 0}
          style={{ fontSize: "18px", padding: "6px 16px", cursor: "pointer" }}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
