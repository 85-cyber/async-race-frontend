import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { createCarInApi, updateCarInApi } from "../api/carApi";
import {
  fetchCarsThunk,
  selectCar,
  startEngineThunk,
  driveModeThunk,
  stopEngineThunk,
  setRaceWinner,
} from "../store/garageSlice";

// Strict separate fragments arrays aligned perfectly by index positions
const CAR_BRANDS = [
  "Porsche",
  "Lamborghini",
  "Ferrari",
  "Aston",
  "Bentley",
  "BMW",
  "Mercedes",
  "Audi",
  "Maserati",
  "Tesla",
];

const CAR_MODELS = [
  "Cayenne",
  "Urus",
  "Purosangue",
  "Martin",
  "Bentayga",
  "X6-M",
  "Benz",
  "RS-Q8",
  "Levante",
  "Model-S",
];

const HEX_BASE = 16777215;
const HEX_STRING_PAD = 6;

const generateRandomColor = (): string => {
  const randomNum = Math.floor(Math.random() * HEX_BASE);
  return `#${randomNum.toString(16).padStart(HEX_STRING_PAD, "0")}`;
};

// Selects brand and model elements using the exact same index integer to stop blending errors
const generateRandomName = (): string => {
  const randomIndex = Math.floor(Math.random() * CAR_BRANDS.length);
  const brand = CAR_BRANDS[randomIndex];
  const model = CAR_MODELS[randomIndex];
  return `${brand} ${model}`;
};

export default function GarageControls(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const { selectedCar, currentPage, cars, animationStatuses } = useAppSelector(
    (state) => state.garage,
  );

  const [createName, setCreateName] = useState("");
  const [createColor, setCreateColor] = useState("#ffffff");
  const [updateName, setUpdateName] = useState("");
  const [updateColor, setUpdateColor] = useState("#ffffff");

  // Determine if any car on the current page is driving or racing
  const isRaceActive = cars.some(
    (car) =>
      animationStatuses[car.id] === "racing" ||
      animationStatuses[car.id] === "broken" ||
      animationStatuses[car.id] === "finished",
  );

  useEffect(() => {
    if (selectedCar) {
      setUpdateName(selectedCar.name);
      setUpdateColor(selectedCar.color);
    }
  }, [selectedCar]);

  const handleCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!createName.trim()) return;
    await createCarInApi({ name: createName, color: createColor });
    setCreateName("");
    setCreateColor("#ffffff"); // Explicitly reset input color picker back to standard white layer
    dispatch(fetchCarsThunk(currentPage));
  };

  const handleUpdate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedCar || !updateName.trim()) return;
    await updateCarInApi(selectedCar.id, {
      name: updateName,
      color: updateColor,
    });
    dispatch(selectCar(null));
    setUpdateName("");
    setUpdateColor("#ffffff"); // Explicitly reset update color picker back to standard white layer
    dispatch(fetchCarsThunk(currentPage));
  };

  // Generates 100 cars one by one sequentially to bypass backend server batch processing clone collisions
  const handleGenerate100 = async (): Promise<void> => {
    const totalCars = 100;

    // Using a safe linear loop instead of Promise.all to prevent mock server payload sync errors
    for (let i = 0; i < totalCars; i++) {
      await createCarInApi({
        name: generateRandomName(),
        color: generateRandomColor(),
      });
    }

    dispatch(fetchCarsThunk(currentPage));
  };

  // Start the sequential workflow for the total race across all rendered cars
  const handleStartRace = (): void => {
    dispatch(setRaceWinner(null));
    cars.forEach(async (car) => {
      // Step 1: Start the engine to set state to racing and fetch duration
      const result = await dispatch(startEngineThunk(car.id));
      if (startEngineThunk.fulfilled.match(result)) {
        // Step 2: Trigger drive mode requests sequentially to monitor live breakages
        dispatch(driveModeThunk(car.id));
      }
    });
  };

  // Reset all cars back to their original idle placements safely
  const handleResetRace = (): void => {
    dispatch(setRaceWinner(null));
    cars.forEach((car) => {
      dispatch(stopEngineThunk(car.id));
    });
  };

  return (
    <div className="controls-panel">
      {/* Create Car Form Panel */}
      <form onSubmit={handleCreate} className="controls-form">
        <input
          type="text"
          placeholder="Enter car name..."
          disabled={isRaceActive}
          value={createName}
          onChange={(e) => setCreateName(e.target.value)}
        />
        <input
          type="color"
          disabled={isRaceActive}
          value={createColor}
          onChange={(e) => setCreateColor(e.target.value)}
        />
        <button type="submit" disabled={isRaceActive}>
          Create Car
        </button>
      </form>

      {/* Update/Edit Selected Car Form Panel */}
      <form onSubmit={handleUpdate} className="controls-form">
        <input
          type="text"
          placeholder={selectedCar ? "Update name..." : "Select a car first..."}
          disabled={!selectedCar || isRaceActive}
          value={updateName}
          onChange={(e) => setUpdateName(e.target.value)}
        />
        <input
          type="color"
          disabled={!selectedCar || isRaceActive}
          value={updateColor}
          onChange={(e) => setUpdateColor(e.target.value)}
        />
        <button type="submit" disabled={!selectedCar || isRaceActive}>
          Update Car
        </button>
      </form>

      {/* Race & Generation Controls Action Bar */}
      <div
        className="race-actions"
        style={{ display: "flex", gap: "10px", marginTop: "10px" }}
      >
        <button
          type="button"
          className="btn-race"
          onClick={handleStartRace}
          disabled={isRaceActive}
        >
          🚀 Start Race
        </button>
        <button
          type="button"
          className="btn-reset"
          onClick={handleResetRace}
          disabled={!isRaceActive}
        >
          🔄 Reset Grid
        </button>
        <button
          type="button"
          className="btn-generate"
          style={{ flexGrow: 1 }}
          onClick={handleGenerate100}
          disabled={isRaceActive}
        >
          Generate 100 Cars 🎲
        </button>
      </div>
    </div>
  );
}
