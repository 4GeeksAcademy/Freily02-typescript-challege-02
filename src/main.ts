if (typeof document !== "undefined") {
  void import("./style.css");
}

function initializeMatrix(): number[][] {
  return Array.from({ length: 8 }, () => Array(10).fill(0));
}

const rowLabels = ["A", "B", "C", "D", "E", "F", "G"];

function showRoom(matrix: number[][]): void {
  const totalColumns = matrix[0]?.length ?? 0;
  const header = `   ${Array.from({ length: totalColumns }, (_, column) => column).join(" ")}`;

  console.log(header);

  for (let row = 0; row < matrix.length; row++) {
    const seats = matrix[row].map((value) => (value === 0 ? "L" : "X")).join(" ");
    console.log(`${row.toString().padStart(2, " ")} ${seats} ${row.toString().padStart(2, " ")}`);
  }

  console.log(header);
}

function reserveSeat(matrix: number[][], row: number, column: number): [boolean, string] {
  const rowExists = row >= 0 && row < matrix.length;
  const columnExists = rowExists && column >= 0 && column < matrix[row].length;

  if (!rowExists || !columnExists) {
    const message = `Reservation failed: position [${row}, ${column}] is out of room bounds.`;
    console.error(`[Reservation] ${message}`);
    return [false, message];
  }

  if (matrix[row][column] === 1) {
    const message = `Reservation failed: seat [${row}, ${column}] is already occupied.`;
    console.error(`[Reservation] ${message}`);
    return [false, message];
  }

  matrix[row][column] = 1;
  const message = `Reservation successful: seat [${row}, ${column}] reserved.`;
  console.log(`[Reservation] ${message}`);
  return [true, message];
}

function releaseSeat(matrix: number[][], row: number, column: number): [boolean, string] {
  const rowExists = row >= 0 && row < matrix.length;
  const columnExists = rowExists && column >= 0 && column < matrix[row].length;

  if (!rowExists || !columnExists) {
    const message = `Release failed: position [${row}, ${column}] is out of bounds.`;
    console.error(`[Reservation] ${message}`);
    return [false, message];
  }

  if (matrix[row][column] === 0) {
    const message = `Release skipped: seat [${row}, ${column}] is already free.`;
    console.log(`[Reservation] ${message}`);
    return [false, message];
  }

  matrix[row][column] = 0;
  const message = `Release successful: seat [${row}, ${column}] is available again.`;
  console.log(`[Reservation] ${message}`);
  return [true, message];
}

function countAvailability(
  matrix: number[][],
  showInConsole = true,
): [number, number] {
  let occupied = 0;
  let available = 0;

  for (let row = 0; row < matrix.length; row++) {
    for (let column = 0; column < matrix[row].length; column++) {
      if (matrix[row][column] === 1) {
        occupied++;
      } else {
        available++;
      }
    }
  }

  if (showInConsole) {
    console.log(`Occupied seats: ${occupied}`);
    console.log(`Available seats: ${available}`);
  }

  return [occupied, available];
}

function findAndReserveAdjacentSeats(matrix: number[][]): [boolean, string] {
  console.log("[Adjacent] Looking for two adjacent available seats...");

  for (let row = 0; row < matrix.length; row++) {
    for (let column = 0; column < matrix[row].length - 1; column++) {
      if (matrix[row][column] === 0 && matrix[row][column + 1] === 0) {
        matrix[row][column] = 1;
        matrix[row][column + 1] = 1;

        const rowLabel = rowLabels[row] ?? `R${row + 1}`;
        const message =
          `Success: adjacent seats reserved at [${rowLabel}-${column + 1}] and [${rowLabel}-${column + 2}].`;

        console.log(
          `[Adjacent] Reservation successful on row ${rowLabel}: columns ${column + 1} and ${column + 2}.`,
        );
        if (typeof window !== "undefined") {
          window.alert(message);
        }
        renderRoomDOM(matrix);
        return [true, message];
      }
    }
  }

  const message = "No adjacent seat pairs are available.";
  console.warn(`[Adjacent] ${message}`);
  if (typeof window !== "undefined") {
    window.alert(message);
  }
  return [false, message];
}

function renderRoomDOM(matrix: number[][]): void {
  const cinemaGrid = document.getElementById('cinema-grid') as HTMLDivElement | null;
  if (!cinemaGrid) {
    return;
  }

  cinemaGrid.innerHTML = "";
  cinemaGrid.className = "mx-auto min-w-[40rem] space-y-2";

  for (let row = 0; row < 8; row++) {
    const rowLabelMessage = rowLabels[row] ?? `R${row + 1}`;
    const rowElement = document.createElement("div");
    rowElement.className = "flex items-center justify-center gap-2";

    const leftLabel = document.createElement("span");
    leftLabel.className = "w-6 text-center text-xs font-bold text-gray-500";
    leftLabel.textContent = rowLabels[row] ?? "";
    rowElement.appendChild(leftLabel);

    const seatsRow = document.createElement("div");
    seatsRow.className = "grid grid-cols-10 gap-2";

    for (let column = 0; column < 10; column++) {
      const seatButton = document.createElement("button");
      seatButton.type = "button";
      seatButton.className =
        "rounded-full h-12 w-12 flex items-center justify-center text-xs font-bold border shadow-sm transition duration-150";
      seatButton.title = `Row ${row + 1}, Seat ${column + 1}`;

      if (matrix[row][column] === 0) {
        seatButton.textContent = "";
        seatButton.classList.add(
          "bg-slate-100",
          "text-slate-500",
          "border-slate-300",
          "hover:border-[#8ec63f]",
          "hover:bg-slate-200",
        );
        seatButton.onclick = () => {
          const [ok, message] = reserveSeat(matrix, row, column);
          if (ok) {
            updateView(matrix, `Seat [${rowLabelMessage}-${column + 1}] selected.`);
          } else {
            updateView(matrix, `Error: ${message}`);
          }
        };
      } else {
        seatButton.textContent = "👤";
        seatButton.classList.add("bg-gray-700", "text-white", "border-gray-700");
        seatButton.onclick = () => {
          const [released] = releaseSeat(matrix, row, column);
          if (released) {
            updateView(matrix, `Seat [${rowLabelMessage}-${column + 1}] released.`);
            return;
          }

          const errorMessage = `Error: seat [${rowLabelMessage}-${column + 1}] is already occupied.`;
          console.error(`[Reservation] ${errorMessage}`);
          updateView(matrix, errorMessage);
        };
      }

      seatsRow.appendChild(seatButton);
    }

    const rightLabel = document.createElement("span");
    rightLabel.className = "w-6 text-center text-xs font-bold text-gray-500";
    rightLabel.textContent = rowLabels[row] ?? "";

    rowElement.appendChild(seatsRow);
    rowElement.appendChild(rightLabel);
    cinemaGrid.appendChild(rowElement);
  }

  console.log("Room rendered successfully");
}

function updateView(matrix: number[][], statusMessage?: string): void {
  renderRoomDOM(matrix);

  const status = document.getElementById("status-message") as HTMLParagraphElement | null;
  const stats = document.getElementById("stats") as HTMLParagraphElement | null;

  if (status && statusMessage) {
    status.textContent = statusMessage;
    status.className = statusMessage.startsWith("Error")
      ? "text-sm font-medium text-rose-600"
      : "text-sm font-medium text-emerald-700";
  }

  if (stats) {
    const [occupied, available] = countAvailability(matrix, false);
    stats.textContent = `Occupied seats: ${occupied} | Available seats: ${available}`;
  }
}

function initializeApp(): void {
  if (typeof document === "undefined") {
    return;
  }

  const room = initializeMatrix();

  updateView(room, "Room loaded. Select an available seat to reserve.");

  const btnFindAdjacent = document.getElementById("btn-find-adjacent") as HTMLButtonElement | null;
  const btnReset = document.getElementById("btn-reset") as HTMLButtonElement | null;
  const btnFill = document.getElementById("btn-fill") as HTMLButtonElement | null;
  const adjacentResult = document.getElementById("adjacent-result") as HTMLParagraphElement | null;

  btnFindAdjacent?.addEventListener("click", () => {
    const [, message] = findAndReserveAdjacentSeats(room);
    updateView(room, message);

    if (adjacentResult) {
      adjacentResult.textContent = message;
    }
  });

  btnReset?.addEventListener("click", () => {
    const newRoom = initializeMatrix();
    for (let row = 0; row < room.length; row++) {
      for (let column = 0; column < room[row].length; column++) {
        room[row][column] = newRoom[row][column];
      }
    }

    if (adjacentResult) {
      adjacentResult.textContent = "";
    }

    updateView(room, "Room reset successfully.");
  });

  btnFill?.addEventListener("click", () => {
    for (let row = 0; row < room.length; row++) {
      for (let column = 0; column < room[row].length; column++) {
        room[row][column] = 1;
      }
    }

    if (adjacentResult) {
      adjacentResult.textContent = "No adjacent seat pairs are available.";
    }

    updateView(room, "Room is now fully occupied.");
  });

  showRoom(room);
}

if (typeof document !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    initializeApp();
  });
}

export {};
