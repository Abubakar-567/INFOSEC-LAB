
// ==========================================
// CIPHER SECURITY STUDIO
// Student: Abubakar
// Roll No: 25021598-112
// ==========================================


// MODULE NAVIGATION

const navButtons = document.querySelectorAll(".nav-btn");
const openButtons = document.querySelectorAll(".open-btn");

function showModule(moduleId) {
  document.querySelectorAll(".module").forEach(section => {
    section.classList.remove("active");
  });

  const target = document.getElementById(moduleId);

  if (!target) return;

  target.classList.add("active");

  navButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.module === moduleId
    );
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    showModule(button.dataset.module);
  });
});

openButtons.forEach(button => {
  button.addEventListener("click", () => {
    showModule(button.dataset.module);
  });
});


// SHARED FUNCTIONS

function cleanText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function modInverse(a, m) {
  a = mod(a, m);

  for (let x = 1; x < m; x++) {
    if (mod(a * x, m) === 1) return x;
  }

  return null;
}


// ==========================================
// HILL CIPHER - 2x2 AND 3x3
// ==========================================

const hillSize = document.getElementById("hillSize");
const hillKeyGrid = document.getElementById("hillKeyGrid");

const defaultHillKeys = {
  2: [3, 3, 2, 5],
  3: [6, 24, 1, 13, 16, 10, 20, 17, 15]
};

function buildHillMatrix() {
  const size = Number(hillSize.value);

  hillKeyGrid.innerHTML = "";

  hillKeyGrid.style.gridTemplateColumns =
    `repeat(${size}, minmax(0, 1fr))`;

  defaultHillKeys[size].forEach((value, index) => {
    const input = document.createElement("input");

    input.type = "number";
    input.step = "1";
    input.value = value;
    input.id = `hillKey${index}`;

    input.setAttribute(
      "aria-label",
      `Key matrix value ${index + 1}`
    );

    hillKeyGrid.appendChild(input);
  });

  document.getElementById("hillMatrixInfo").textContent =
    `Selected matrix: ${size} × ${size}`;
}

hillSize.addEventListener("change", buildHillMatrix);


function getHillMatrix() {
  const size = Number(hillSize.value);

  const values = [...hillKeyGrid.querySelectorAll("input")]
    .map(input => Number(input.value));

  if (
    values.length !== size * size ||
    values.some(value => !Number.isSafeInteger(value))
  ) {
    throw new Error("Enter an integer in every key matrix cell.");
  }

  return Array.from({ length: size }, (_, row) =>
    values.slice(row * size, (row + 1) * size)
      .map(value => mod(value, 26))
  );
}


// FIND MATRIX DETERMINANT

function determinant(matrix) {
  const n = matrix.length;

  if (n === 1) {
    return matrix[0][0];
  }

  if (n === 2) {
    return (
      matrix[0][0] * matrix[1][1] -
      matrix[0][1] * matrix[1][0]
    );
  }

  let result = 0;

  for (let col = 0; col < n; col++) {
    const minor = matrix.slice(1).map(row =>
      row.filter((_, index) => index !== col)
    );

    result +=
      (col % 2 === 0 ? 1 : -1) *
      matrix[0][col] *
      determinant(minor);
  }

  return result;
}


// MATRIX MINOR

function getMinor(matrix, rowIndex, colIndex) {
  return matrix
    .filter((_, row) => row !== rowIndex)
    .map(row =>
      row.filter((_, col) => col !== colIndex)
    );
}


// MATRIX INVERSE

function inverseMatrix(matrix) {
  const n = matrix.length;

  const detInverse = modInverse(
    determinant(matrix),
    26
  );

  if (detInverse === null) {
    throw new Error(
      "Invalid key: determinant must be coprime with 26."
    );
  }

  // 2x2 inverse matrix

  if (n === 2) {
    return [
      [
        mod(matrix[1][1] * detInverse, 26),
        mod(-matrix[0][1] * detInverse, 26)
      ],
      [
        mod(-matrix[1][0] * detInverse, 26),
        mod(matrix[0][0] * detInverse, 26)
      ]
    ];
  }

  // 3x3 adjugate matrix

  const adjugate = Array.from(
    { length: n },
    () => Array(n).fill(0)
  );

  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {

      const minorDet = determinant(
        getMinor(matrix, col, row)
      );

      const sign =
        (row + col) % 2 === 0 ? 1 : -1;

      adjugate[row][col] = mod(
        sign * minorDet * detInverse,
        26
      );
    }
  }

  return adjugate;
}


// HILL ENCRYPTION AND DECRYPTION

function hillProcess(text, decrypt = false) {

  let message = cleanText(text);

  if (!message) {
    throw new Error(
      "Please enter a message containing letters A-Z."
    );
  }

  const key = getHillMatrix();
  const size = key.length;

  const workingKey = decrypt
    ? inverseMatrix(key)
    : key;

  if (decrypt && message.length % size !== 0) {
    throw new Error(
      `Ciphertext length must be a multiple of ${size}.`
    );
  }

  if (!decrypt) {
    while (message.length % size !== 0) {
      message += "X";
    }
  }

  let result = "";

  for (let start = 0; start < message.length; start += size) {

    const block = Array.from(
      { length: size },
      (_, i) => message.charCodeAt(start + i) - 65
    );

    for (let row = 0; row < size; row++) {

      let sum = 0;

      for (let col = 0; col < size; col++) {
        sum += workingKey[row][col] * block[col];
      }

      result += String.fromCharCode(
        mod(sum, 26) + 65
      );
    }
  }

  return result;
}


// HILL ENCRYPT BUTTON

document.getElementById("hillEncrypt")
  .addEventListener("click", () => {

    try {
      const message =
        document.getElementById("hillMessage").value;

      const result = hillProcess(message);

      document.getElementById("hillResult").textContent =
        result;

      document.getElementById("hillStatus").textContent =
        "✓ Encryption completed successfully. Remove padding X manually if one was added.";

    } catch (error) {
      document.getElementById("hillStatus").textContent =
        error.message;
    }
  });


// HILL DECRYPT BUTTON

document.getElementById("hillDecrypt")
  .addEventListener("click", () => {

    try {
      const message =
        document.getElementById("hillMessage").value;

      const result = hillProcess(message, true);

      document.getElementById("hillResult").textContent =
        result;

      document.getElementById("hillStatus").textContent =
        "✓ Decryption completed successfully.";

    } catch (error) {
      document.getElementById("hillStatus").textContent =
        error.message;
    }
  });


// HILL CLEAR BUTTON

document.getElementById("hillClear")
  .addEventListener("click", () => {

    document.getElementById("hillMessage").value = "";

    document.getElementById("hillResult").textContent =
      "Your result will appear here...";

    document.getElementById("hillStatus").textContent = "";
  });


// ==========================================
// PLAYFAIR CIPHER
// ==========================================


// CREATE PLAYFAIR MATRIX

function createPlayfairMatrix(keyword) {

  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";

  const source =
    cleanText(keyword).replace(/J/g, "I") +
    alphabet;

  let letters = "";

  for (const char of source) {
    if (!letters.includes(char)) {
      letters += char;
    }
  }

  return letters.split("");
}


// DISPLAY PLAYFAIR MATRIX

function displayPlayfairMatrix(matrix) {

  const container =
    document.getElementById("playfairMatrix");

  container.innerHTML = "";

  matrix.forEach(letter => {

    const cell = document.createElement("span");

    cell.textContent = letter;

    container.appendChild(cell);
  });
}


// PREPARE PLAYFAIR PAIRS

function playfairPairs(text) {

  const message =
    cleanText(text).replace(/J/g, "I");

  const pairs = [];

  let i = 0;

  while (i < message.length) {

    const first = message[i];
    const second = message[i + 1];

    if (!second) {
      pairs.push([first, "X"]);
      i++;
    }

    else if (first === second) {
      pairs.push([first, "X"]);
      i++;
    }

    else {
      pairs.push([first, second]);
      i += 2;
    }
  }

  return pairs;
}


// PLAYFAIR PROCESS

function playfairProcess(
  text,
  keyword,
  decrypt = false
) {

  if (!cleanText(keyword)) {
    throw new Error(
      "Please enter a keyword containing letters A-Z."
    );
  }

  const message =
    cleanText(text).replace(/J/g, "I");

  if (!message) {
    throw new Error(
      "Please enter a message containing letters A-Z."
    );
  }

  const matrix = createPlayfairMatrix(keyword);

  displayPlayfairMatrix(matrix);

  let pairs;

  if (decrypt) {

    if (message.length % 2 !== 0) {
      throw new Error(
        "Ciphertext must contain an even number of letters."
      );
    }

    pairs = [];

    for (let i = 0; i < message.length; i += 2) {
      pairs.push([
        message[i],
        message[i + 1]
      ]);
    }

  } else {
    pairs = playfairPairs(message);
  }

  let result = "";

  const direction = decrypt ? -1 : 1;

  for (const [first, second] of pairs) {

    const index1 = matrix.indexOf(first);
    const index2 = matrix.indexOf(second);

    let r1 = Math.floor(index1 / 5);
    let c1 = index1 % 5;

    let r2 = Math.floor(index2 / 5);
    let c2 = index2 % 5;

    // SAME ROW

    if (r1 === r2) {

      c1 = mod(c1 + direction, 5);
      c2 = mod(c2 + direction, 5);

    }

    // SAME COLUMN

    else if (c1 === c2) {

      r1 = mod(r1 + direction, 5);
      r2 = mod(r2 + direction, 5);

    }

    // RECTANGLE RULE

    else {
      [c1, c2] = [c2, c1];
    }

    result +=
      matrix[r1 * 5 + c1] +
      matrix[r2 * 5 + c2];
  }

  return result;
}


// PLAYFAIR BUTTON FUNCTION

function runPlayfair(decrypt = false) {

  try {

    const message =
      document.getElementById("playfairMessage").value;

    const keyword =
      document.getElementById("playfairKey").value;

    const result = playfairProcess(
      message,
      keyword,
      decrypt
    );

    document.getElementById("playfairResult").textContent =
      result;

    document.getElementById("playfairStatus").textContent =
      decrypt
        ? "✓ Decryption completed. Remove filler X characters where appropriate."
        : "✓ Encryption completed successfully.";

  } catch (error) {

    document.getElementById("playfairStatus").textContent =
      error.message;
  }
}


// PLAYFAIR ENCRYPT BUTTON

document.getElementById("playfairEncrypt")
  .addEventListener("click", () => {
    runPlayfair(false);
  });


// PLAYFAIR DECRYPT BUTTON

document.getElementById("playfairDecrypt")
  .addEventListener("click", () => {
    runPlayfair(true);
  });


// PLAYFAIR CLEAR BUTTON

document.getElementById("playfairClear")
  .addEventListener("click", () => {

    document.getElementById("playfairMessage").value = "";

    document.getElementById("playfairResult").textContent =
      "Your result will appear here...";

    document.getElementById("playfairStatus").textContent = "";
  });


// UPDATE MATRIX WHEN KEYWORD CHANGES

document.getElementById("playfairKey")
  .addEventListener("input", () => {

    const key =
      document.getElementById("playfairKey").value;

    if (cleanText(key)) {
      displayPlayfairMatrix(
        createPlayfairMatrix(key)
      );
    }
  });


// INITIAL PLAYFAIR MATRIX

displayPlayfairMatrix(
  createPlayfairMatrix("MONARCHY")
);


// ==========================================
// RAIL FENCE CIPHER
// ==========================================


// VALIDATE RAILS

function validateRails() {

  const rails =
    Number(document.getElementById("railCount").value);

  if (
    !Number.isInteger(rails) ||
    rails < 2 ||
    rails > 20
  ) {
    throw new Error(
      "Enter a number of rails between 2 and 20."
    );
  }

  return rails;
}


// RAIL FENCE ENCRYPTION

function railEncrypt(text, rails) {

  const fence = Array.from(
    { length: rails },
    () => []
  );

  let row = 0;
  let direction = 1;

  for (const char of text) {

    fence[row].push(char);

    if (row === 0) {
      direction = 1;
    }

    else if (row === rails - 1) {
      direction = -1;
    }

    row += direction;
  }

  return fence
    .map(line => line.join(""))
    .join("");
}


// RAIL FENCE DECRYPTION

function railDecrypt(text, rails) {

  const pattern = [];

  let row = 0;
  let direction = 1;

  for (let i = 0; i < text.length; i++) {

    pattern.push(row);

    if (row === 0) {
      direction = 1;
    }

    else if (row === rails - 1) {
      direction = -1;
    }

    row += direction;
  }

  const counts = Array(rails).fill(0);

  pattern.forEach(r => counts[r]++);

  const fence = [];

  let position = 0;

  for (let r = 0; r < rails; r++) {

    fence[r] = text
      .slice(position, position + counts[r])
      .split("");

    position += counts[r];
  }

  const indexes = Array(rails).fill(0);

  let result = "";

  for (const rail of pattern) {

    result += fence[rail][indexes[rail]++];
  }

  return result;
}


// RAIL FENCE PROCESS

function runRailFence(decrypt = false) {

  try {

    const message =
      document.getElementById("railMessage").value;

    if (!message) {
      throw new Error("Please enter a message.");
    }

    const rails = validateRails();

    const result = decrypt
      ? railDecrypt(message, rails)
      : railEncrypt(message, rails);

    document.getElementById("railResult").textContent =
      result;

    document.getElementById("railStatus").textContent =
      decrypt
        ? "✓ Decryption completed successfully."
        : "✓ Encryption completed successfully.";

  } catch (error) {

    document.getElementById("railStatus").textContent =
      error.message;
  }
}


// RAIL ENCRYPT BUTTON

document.getElementById("railEncrypt")
  .addEventListener("click", () => {
    runRailFence(false);
  });


// RAIL DECRYPT BUTTON

document.getElementById("railDecrypt")
  .addEventListener("click", () => {
    runRailFence(true);
  });


// RAIL CLEAR BUTTON

document.getElementById("railClear")
  .addEventListener("click", () => {

    document.getElementById("railMessage").value = "";

    document.getElementById("railResult").textContent =
      "Your result will appear here...";

    document.getElementById("railStatus").textContent = "";
  });


// INITIALIZE HILL MATRIX

buildHillMatrix();
