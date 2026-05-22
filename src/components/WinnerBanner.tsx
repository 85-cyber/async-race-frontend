import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { setRaceWinner } from "../store/garageSlice";

export default function WinnerBanner(): React.JSX.Element | null {
  const dispatch = useAppDispatch();
  const raceWinner = useAppSelector((state) => state.garage.raceWinner);

  // Automatically dismiss the banner if any keyboard key is pressed for maximum accessibility
  useEffect(() => {
    if (!raceWinner) return;

    const handleKeyDown = (): void => {
      dispatch(setRaceWinner(null));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [raceWinner, dispatch]);

  // If there is no active race winner inside the store, do not render the layout template
  if (!raceWinner) return null;

  const handleDismiss = (): void => {
    dispatch(setRaceWinner(null));
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px] select-none animate-fade-in"
      onClick={handleDismiss} // Clicking anywhere on the screen background overlay dismisses the banner instantly
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        zIndex: 9999,
        cursor: "pointer", // Visual anchor indicating the user can click to close
      }}
    >
      {/* Expanded Neon glowing container card wrapper with strict text centering alignment */}
      <div
        className="bg-zinc-950 border-4 rounded-3xl px-16 py-10 text-center font-mono max-w-lg w-full mx-4 relative"
        onClick={(e) => e.stopPropagation()} // Prevents clicks inside the actual text dialog boundaries from closing it accidentally
        style={{
          boxShadow:
            "inset 0 0 20px rgba(34,211,238,0.25), 0 0 40px rgba(34,211,238,0.65)",
          borderColor: "#22d3ee",
          backgroundColor: "#090a0f",
          cursor: "default",
          display: "flex",
          flexDirection: "column",
          alignItems: "center", // Strictly centers content rows horizontally
          justifyContent: "center", // Strictly centers content rows vertically
          textAlign: "center", // Forces perfect inline text block centering alignment
        }}
      >
        {/* Title text */}
        <h2
          className="text-3xl font-black tracking-widest mb-6 uppercase"
          style={{
            color: "#facc15",
            margin: "0 0 16px 0",
            textAlign: "center",
            width: "100%",
          }}
        >
          🏆 WINNER 🏆
        </h2>

        {/* Champion Name */}
        <p
          className="text-2xl font-bold tracking-wide uppercase mb-3 truncate"
          style={{
            color: "#34d399",
            margin: "0 0 12px 0",
            textAlign: "center",
            width: "100%",
          }}
        >
          {raceWinner.name}
        </p>

        {/* Best Timing Record */}
        <p
          className="text-xl tracking-wider font-semibold uppercase mb-6"
          style={{
            color: "#34d399",
            margin: "0 0 24px 0",
            textAlign: "center",
            width: "100%",
          }}
        >
          TIME: {raceWinner.time} S
        </p>

        {/* Small subtle hints label */}
        <div
          style={{
            color: "#71717a",
            fontSize: "11px",
            textTransform: "uppercase",
            letterSpacing: "1px",
            textAlign: "center",
            width: "100%",
          }}
        >
          Click anywhere to dismiss
        </div>
      </div>
    </div>
  );
}
