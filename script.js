const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const repairForm = document.querySelector("[data-repair-form]");

const closeMenu = () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  navigation?.classList.remove("is-open");
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navigation?.classList.toggle("is-open", !isOpen);
});

navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

window.addEventListener(
  "scroll",
  () => header?.classList.toggle("is-scrolled", window.scrollY > 10),
  { passive: true },
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const hoursStatus = document.querySelector("[data-hours-status]");
const hoursNote = document.querySelector("[data-hours-note]");
const today = new Date().getDay();

if (today === 0 && hoursStatus && hoursNote) {
  hoursStatus.textContent = "Closed today";
  hoursNote.textContent = "Sunday";
}

document.querySelectorAll("[data-repair-issue]").forEach((link) => {
  link.addEventListener("click", () => {
    const issue = [...(repairForm?.querySelectorAll('input[name="issue"]') || [])].find(
      (option) => option.value === link.dataset.repairIssue,
    );

    if (!issue) return;

    issue.checked = true;
    issue.dispatchEvent(new Event("change", { bubbles: true }));
  });
});

repairForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!repairForm.reportValidity()) return;

  const formData = new FormData(repairForm);
  const device = formData.get("device");
  const issue = formData.get("issue");
  const details = String(formData.get("details") || "").trim();
  const subject = `Repair enquiry: ${device} — ${issue}`;
  const lines = [
    "Hi Dan,",
    "",
    "I’d like to ask about a repair.",
    "",
    `Device: ${device}`,
    `Repair needed: ${issue}`,
  ];

  if (details) lines.push(`Details: ${details}`);

  lines.push("", "Thanks");

  window.emailComposer.open({ subject, lines });
});

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});
