const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const questionText = document.getElementById("question-text");
const buttonsWrapper = document.getElementById("buttons-wrapper");
const card = document.querySelector(".card");

let accepted = false;

/**
 * Move the "No" button to a new random position within the card,
 * staying away from the pointer/touch point and inside safe margins.
 */
function moveNoButtonAway(pointerX, pointerY) {
  if (accepted) return; // stop moving after "Yes"

  const cardRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  // Activate absolute positioning within wrapper for more flexibility
  buttonsWrapper.classList.add("no-escape-mode");

  const margin = 16; // keep a little margin from card edges
  const maxX = cardRect.width - btnRect.width - margin;
  const maxY = cardRect.height - btnRect.height - margin;

  // Fallback in case dimensions are odd
  const safeMaxX = Math.max(maxX, margin);
  const safeMaxY = Math.max(maxY, margin);

  // Generate a random position, but keep it not too close to pointer
  let newLeft, newTop;
  let attempts = 0;
  const maxAttempts = 30;
  const minDistance = 80; // in pixels

  do {
    newLeft = margin + Math.random() * safeMaxX;
    newTop = margin + Math.random() * safeMaxY;

    // Convert button center position to viewport coordinates to compare with pointer
    const centerX = cardRect.left + newLeft + btnRect.width / 2;
    const centerY = cardRect.top + newTop + btnRect.height / 2;

    const dx = centerX - pointerX;
    const dy = centerY - pointerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > minDistance || attempts >= maxAttempts) {
      break;
    }
    attempts++;
  } while (true);

  noBtn.style.left = newLeft + "px";
  noBtn.style.top = newTop + "px";
}

/**
 * Helper to detect if a pointer is near the No button.
 * We trigger movement if the pointer enters this "danger zone".
 */
function isPointerNearNoButton(pointerX, pointerY, threshold) {
  const rect = noBtn.getBoundingClientRect();
  const expandedRect = {
    left: rect.left - threshold,
    right: rect.right + threshold,
    top: rect.top - threshold,
    bottom: rect.bottom + threshold,
  };
  return (
    pointerX >= expandedRect.left &&
    pointerX <= expandedRect.right &&
    pointerY >= expandedRect.top &&
    pointerY <= expandedRect.bottom
  );
}

// Mouse interaction: move No button when cursor comes near
document.addEventListener("mousemove", (e) => {
  if (accepted) return;

  const threshold = 80; // distance at which the button starts to flee
  if (isPointerNearNoButton(e.clientX, e.clientY, threshold)) {
    moveNoButtonAway(e.clientX, e.clientY);
  }
});

// Also move away on direct hover to make it nearly impossible to click
noBtn.addEventListener("mouseover", (e) => {
  if (accepted) return;
  moveNoButtonAway(e.clientX, e.clientY);
});

// Touch interaction: treat touchstart near the No button as danger
document.addEventListener(
  "touchstart",
  (e) => {
    if (accepted) return;
    const touch = e.touches[0];
    if (!touch) return;

    const x = touch.clientX;
    const y = touch.clientY;
    const threshold = 90;

    if (isPointerNearNoButton(x, y, threshold)) {
      moveNoButtonAway(x, y);
    }
  },
  { passive: true },
);

/**
 * Create a single floating heart element for a simple confetti effect.
 */
function createFloatingHeart() {
  const heart = document.createElement("div");
  heart.className = "floating-heart";
  heart.textContent = "❤";

  const size = 14 + Math.random() * 10;
  heart.style.fontSize = size + "px";

  // Random position along the width of the viewport
  const startX = Math.random() * window.innerWidth;
  const startY = window.innerHeight - 40 - Math.random() * 80; // roughly around the buttons

  heart.style.left = startX + "px";
  heart.style.top = startY + "px";
  heart.style.color = Math.random() > 0.5 ? "#ff3366" : "#ff8ab3";

  document.body.appendChild(heart);

  // Remove after animation ends
  setTimeout(() => {
    heart.remove();
  }, 2600);
}

/**
 * Launch a small burst of hearts when "Yes" is clicked.
 */
function launchHeartBurst() {
  const count = 22;
  for (let i = 0; i < count; i++) {
    setTimeout(createFloatingHeart, i * 70);
  }
}

// Handle "Yes" click: show success state, stop No button antics
yesBtn.addEventListener("click", () => {
  accepted = true;

  // Replace question and show a sweet message
  questionText.textContent = "kont 3arfha azin dyali  ❤️";

  // Optionally remove the No button and restyle Yes
  noBtn.style.display = "none";
  yesBtn.textContent = "❤️ My Valentine ❤️";
  yesBtn.style.cursor = "default";
  yesBtn.disabled = true;

  // Sub message
  const sub = document.createElement("p");
  sub.className = "sub-message";
  sub.textContent = "You just made this heart very happy.";
  card.appendChild(sub);

  // Fire floating hearts
  launchHeartBurst();
});
