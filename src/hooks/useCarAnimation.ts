import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { setRaceWinner } from "../store/garageSlice";
import type { AnimationStatus } from "../store/garageSlice";
import { saveOrUpdateWinnerInApi } from "../api/winnersApi";

const MILLISECONDS_DENOMINATOR = 1000;
const FIXED_DIGITS = 2;
const TRACK_FINISH_PADDING = 60; // 60px offset lets the car drive completely onto the checkerboard flag area

/**
 * Custom hook to control car movement and register the first finisher as champion
 */
export const useCarAnimation = (
  carId: number,
  status: AnimationStatus,
  duration: number,
  carName: string,
): void => {
  const dispatch = useAppDispatch();
  const animationRef = useRef<Animation | null>(null);
  const currentWinner = useAppSelector((state) => state.garage.raceWinner);

  // Ref container to avoid closure traps inside the native onfinish callback
  const winnerRef = useRef(currentWinner);

  useEffect(() => {
    winnerRef.current = currentWinner;
  }, [currentWinner]);

  useEffect(() => {
    const element = document.getElementById(`car-track-${carId}`);
    if (!element) return;

    // Phase 1: Fire up translation animation when engine is racing
    if (status === "racing" && duration > 0) {
      if (animationRef.current) {
        animationRef.current.cancel();
      }

      element.style.top = "50%";
      element.style.transform = "translateY(-50%) translateX(0px)";

      const parentWidth =
        element.parentElement?.getBoundingClientRect().width || 500;
      const travelDistance = parentWidth - TRACK_FINISH_PADDING;

      const animation = element.animate(
        [
          { transform: "translateY(-50%) translateX(0px)" },
          { transform: `translateY(-50%) translateX(${travelDistance}px)` },
        ],
        { duration, fill: "forwards", easing: "linear" },
      );
      animationRef.current = animation;

      animation.onfinish = () => {
        // Strictly lock the car on top of the finish line flags until manual grid reset is pressed
        element.style.transform = `translateY(-50%) translateX(${travelDistance}px)`;

        if (!winnerRef.current) {
          const raceTime = Number(
            (duration / MILLISECONDS_DENOMINATOR).toFixed(FIXED_DIGITS),
          );

          dispatch(setRaceWinner({ name: carName, time: raceTime }));
          saveOrUpdateWinnerInApi(carId, raceTime).catch(console.error);
        }
      };
    }

    // Phase 2: Instant freeze if engine fails with 500 error code
    if (status === "broken" && animationRef.current) {
      animationRef.current.pause();
    }

    // Phase 3: Total reset grid state back to 0px
    if (status === "idle") {
      if (animationRef.current) {
        animationRef.current.cancel();
        animationRef.current = null;
      }
      element.style.transform = "translateY(-50%) translateX(0px)";
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.cancel();
      }
    };
  }, [status, carId, duration, carName, dispatch]);
};
