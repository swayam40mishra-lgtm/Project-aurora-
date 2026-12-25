
// Birthday: 26 December 2008, at 00:00 local time.
const birthDate = new Date(2008, 11, 26, 0, 0, 0);

const openButton = document.getElementById("openBtn");
const introScreen = document.getElementById("intro");
const birthdayScreen = document.getElementById("birthday");

// Calculate and display elapsed time
function updateTime() {
  const elapsed = Math.max(0, Date.now() - birthDate.getTime());

  const days = Math.floor(elapsed / 86400000);
  const hours = Math.floor(elapsed / 3600000);
  const minutes = Math.floor(elapsed / 60000);

  document.getElementById("days").textContent =
    days.toLocaleString("en-IN");

  document.getElementById("hours").textContent =
    hours.toLocaleString("en-IN");

  document.getElementById("minutes").textContent =
    minutes.toLocaleString("en-IN");
}

// Opening button
openButton.addEventListener("click", () => {
  introScreen.classList.add("hidden");
  birthdayScreen.classList.remove("hidden");
  birthdayScreen.classList.add("fade");

  updateTime();
  setInterval(updateTime, 10000);
});

// Instagram redirect button
document.getElementById("instaBtn").addEventListener("click", () => {
  window.open(
    "https://www.instagram.com/18yearsofbecoming?evlk=MWsxeHFjbnIweDN2dg==",
    "_blank",
    "noopener,noreferrer"
  );
});
