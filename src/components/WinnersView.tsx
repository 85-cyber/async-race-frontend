import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { setWinnersPage, setWinnersSort } from "../store/garageSlice";
import { fetchWinnersFromApi } from "../api/winnersApi";
import { fetchCarFromApi } from "../api/carApi";
import type { Winner, Car } from "../api/types";

const WINNERS_PER_PAGE = 10;
const GRID_TEMPLATE = "80px 100px 2fr 120px 180px";

export default function WinnersView(): React.JSX.Element {
  const dispatch = useAppDispatch();

  const { winnersPage, winnersSortField, winnersSortOrder } = useAppSelector(
    (state) => state.garage,
  );

  const [winnersWithData, setWinnersWithData] = useState<
    (Winner & { car?: Car })[]
  >([]);
  const [totalCount, setTotalCount] = useState(0);

  const loadWinnersData = async (): Promise<void> => {
    try {
      const data = await fetchWinnersFromApi(
        winnersPage,
        winnersSortField,
        winnersSortOrder,
      );

      const enrichedRequests = data.items.map(async (winner) => {
        try {
          const carData = await fetchCarFromApi(winner.id);
          return { ...winner, car: carData };
        } catch {
          return {
            ...winner,
            car: { id: winner.id, name: "Unknown Vehicle", color: "#555555" },
          };
        }
      });

      const resolvedWinners = await Promise.all(enrichedRequests);
      setWinnersWithData(resolvedWinners);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error(
        "Failed to load enriched championship leaderboard logs:",
        error,
      );
    }
  };

  useEffect(() => {
    loadWinnersData();
  }, [winnersPage, winnersSortField, winnersSortOrder]);

  const handleToggleSort = (field: "wins" | "time"): void => {
    if (winnersSortField === field) {
      const nextOrder = winnersSortOrder === "ASC" ? "DESC" : "ASC";
      dispatch(setWinnersSort({ field, order: nextOrder }));
    } else {
      dispatch(setWinnersSort({ field, order: "DESC" }));
    }
  };

  const totalPages = Math.ceil(totalCount / WINNERS_PER_PAGE);

  return (
    <div
      style={{
        fontFamily: "monospace",
        color: "#ffffff",
        padding: "16px",
        maxWidth: "1024px",
        margin: "0 auto",
        userSelect: "none",
      }}
    >
      <h2
        style={{
          fontSize: "1.875rem",
          fontWeight: 900,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#ff007f",
          marginBottom: "24px",
        }}
      >
        WINNERS ({totalCount})
      </h2>

      {/* Pure CSS Grid Table Container */}
      <div
        style={{
          border: "2px solid rgba(157, 78, 221, 0.4)",
          borderRadius: "12px",
          backgroundColor: "rgba(9, 10, 15, 0.8)",
          overflow: "hidden",
          boxShadow: "0 0 20px rgba(157, 78, 221, 0.15)",
        }}
      >
        {/* Table Header Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: GRID_TEMPLATE,
            alignItems: "center",
            backgroundColor: "#181825",
            borderBottom: "2px solid #9d4edd",
            color: "#a1a1aa",
            fontWeight: "bold",
            textTransform: "uppercase",
            fontSize: "12px",
            padding: "16px",
          }}
        >
          {/* Column name strictly updated to comply with Car Number specifications */}
          <div style={{ textAlign: "center" }}>NUMBER</div>
          <div style={{ textAlign: "center" }}>CAR</div>
          <div>NAME</div>
          <div
            style={{
              cursor: "pointer",
              color: winnersSortField === "wins" ? "#ff007f" : "#a1a1aa",
            }}
            onClick={() => handleToggleSort("wins")}
          >
            WINS{" "}
            {winnersSortField === "wins"
              ? winnersSortOrder === "ASC"
                ? "▲"
                : "▼"
              : ""}
          </div>
          <div
            style={{
              cursor: "pointer",
              color: winnersSortField === "time" ? "#ff007f" : "#a1a1aa",
            }}
            onClick={() => handleToggleSort("time")}
          >
            BEST TIME (SECONDS){" "}
            {winnersSortField === "time"
              ? winnersSortOrder === "ASC"
                ? "▲"
                : "▼"
              : ""}
          </div>
        </div>

        {/* Table Body Rows */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {winnersWithData.map((winner) => {
            return (
              <div
                key={winner.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: GRID_TEMPLATE,
                  alignItems: "center",
                  borderBottom: "1px solid #1f1f2e",
                  padding: "12px 16px",
                  textTransform: "uppercase",
                }}
              >
                {/* Fixed: Renders the absolute dynamic unique Car Number ID from backend instead of row index */}
                <div
                  style={{
                    textAlign: "center",
                    color: "#e4e4e7",
                    fontWeight: "bold",
                  }}
                >
                  {winner.id}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <svg width="25" height="40" viewBox="0 0 50 100">
                    <path
                      d="M10 20 Q10 5 25 5 Q40 5 40 20 L42 80 Q42 95 25 95 Q10 95 10 80 Z"
                      fill={winner.car?.color || "#ffffff"}
                    />
                    <path
                      d="M18 35 Q25 25 32 35 L30 55 Q25 60 20 55 Z"
                      fill="#111"
                      opacity="0.8"
                    />
                    <rect
                      x="5"
                      y="18"
                      width="6"
                      height="12"
                      rx="2"
                      fill="#18181c"
                      stroke="#3a3a40"
                    />
                    <rect
                      x="39"
                      y="18"
                      width="6"
                      height="12"
                      rx="2"
                      fill="#18181c"
                      stroke="#3a3a40"
                    />
                    <rect
                      x="4"
                      y="72"
                      width="7"
                      height="14"
                      rx="2"
                      fill="#18181c"
                      stroke="#3a3a40"
                    />
                    <rect
                      x="39"
                      y="72"
                      width="7"
                      height="14"
                      rx="2"
                      fill="#18181c"
                      stroke="#3a3a40"
                    />
                  </svg>
                </div>

                <div
                  style={{
                    color: "#e4e4e7",
                    fontSize: "14px",
                    fontWeight: "bold",
                    letterSpacing: "0.05em",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    paddingRight: "16px",
                  }}
                >
                  {winner.car?.name || "LOADING..."}
                </div>
                <div
                  style={{
                    color: "#facc15",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  {winner.wins}
                </div>
                <div
                  style={{
                    color: "#34d399",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  {winner.time}s
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
            gap: "16px",
            marginTop: "24px",
          }}
        >
          <button
            type="button"
            onClick={() =>
              dispatch(setWinnersPage(Math.max(winnersPage - 1, 1)))
            }
            disabled={winnersPage === 1}
            style={{
              padding: "6px 16px",
              border: "1px solid #00f0ff",
              color: "#00f0ff",
              backgroundColor: "transparent",
              fontWeight: "bold",
              borderRadius: "4px",
              cursor: "pointer",
              opacity: winnersPage === 1 ? 0.3 : 1,
            }}
          >
            ◀ PREV
          </button>
          <span
            style={{
              color: "#a1a1aa",
              fontSize: "12px",
              letterSpacing: "0.1em",
            }}
          >
            PAGE{" "}
            <span style={{ color: "#ff007f", fontWeight: "black" }}>
              #{winnersPage}
            </span>{" "}
            OF {totalPages}
          </span>
          <button
            type="button"
            onClick={() =>
              dispatch(setWinnersPage(Math.min(winnersPage + 1, totalPages)))
            }
            disabled={winnersPage === totalPages}
            style={{
              padding: "6px 16px",
              border: "1px solid #00f0ff",
              color: "#00f0ff",
              backgroundColor: "transparent",
              fontWeight: "bold",
              borderRadius: "4px",
              cursor: "pointer",
              opacity: winnersPage === totalPages ? 0.3 : 1,
            }}
          >
            NEXT ▶
          </button>
        </div>
      )}
    </div>
  );
}
