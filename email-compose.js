const DAN_EMAIL = "danthephone@gmail.com";

const dialog = document.createElement("dialog");
dialog.className = "email-dialog";
dialog.setAttribute("aria-labelledby", "email-dialog-title");
dialog.innerHTML = `
  <form class="email-dialog__panel" data-email-form>
    <button class="email-dialog__close" type="button" aria-label="Close email options" data-email-close>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg>
    </button>
    <div class="email-dialog__icon" aria-hidden="true">
      <svg viewBox="0 0 32 32"><rect x="4" y="7" width="24" height="18" rx="4"></rect><path d="m6 10 10 8 10-8"></path></svg>
    </div>
    <p class="email-dialog__eyebrow">Email enquiry</p>
    <h2 id="email-dialog-title">How would you like to email Dan?</h2>
    <p class="email-dialog__intro">Add your details so Dan knows where to reply, then choose Gmail or another email app.</p>

    <label class="email-dialog__field">
      <span>Your name <small>(optional)</small></span>
      <input type="text" name="customer_name" autocomplete="name" placeholder="e.g. Sarah Murphy">
    </label>

    <label class="email-dialog__field">
      <span>Your email address</span>
      <input type="email" name="customer_email" autocomplete="email" placeholder="you@example.com" required>
    </label>

    <div class="email-dialog__actions">
      <button class="email-dialog__gmail" type="submit" data-email-method="gmail">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="gmail-blue" d="M3 6.8 12 13.6V20H5a2 2 0 0 1-2-2Z"></path><path class="gmail-green" d="M21 6.8V18a2 2 0 0 1-2 2h-7v-6.4Z"></path><path class="gmail-red" d="M21 6.8 18.3 5 12 9.8 5.7 5 3 6.8V5.5A2.5 2.5 0 0 1 7 3.5l5 3.8 5-3.8a2.5 2.5 0 0 1 4 2Z"></path><path class="gmail-yellow" d="M3 6.8 5.7 5 12 9.8 18.3 5 21 6.8 12 13.6Z"></path></svg>
        Continue with Gmail
      </button>
      <button class="email-dialog__other" type="submit" data-email-method="mailto">
        Use another email app
      </button>
    </div>

    <p class="email-dialog__privacy">
      Your details are only added to the draft. This website does not store them or send anything until you press Send in your email service. Gmail sign-in happens securely on Google.
    </p>
  </form>
`;
document.body.append(dialog);

const emailForm = dialog.querySelector("[data-email-form]");
const firstField = dialog.querySelector('[name="customer_name"]');
let draft = null;

function closeDialog() {
  if (dialog.open) dialog.close();
}

function buildBody(name, replyEmail) {
  return [
    `Name: ${name || "Not provided"}`,
    `Reply email: ${replyEmail}`,
    "",
    ...draft.lines,
  ].join("\n");
}

window.emailComposer = {
  open({ subject, lines }) {
    draft = { subject, lines: [...lines] };
    emailForm.reset();
    dialog.showModal();
    firstField.focus();
  },
};

emailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!emailForm.reportValidity() || !draft) return;

  const formData = new FormData(emailForm);
  const name = String(formData.get("customer_name") || "").trim();
  const replyEmail = String(formData.get("customer_email") || "").trim();
  const body = buildBody(name, replyEmail);
  const method = event.submitter?.dataset.emailMethod;

  if (method === "gmail") {
    const params = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: DAN_EMAIL,
      su: draft.subject,
      body,
    });
    window.open(`https://mail.google.com/mail/?${params}`, "_blank", "noopener,noreferrer");
  } else {
    window.location.href = `mailto:${DAN_EMAIL}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(body)}`;
  }

  closeDialog();
});

dialog.querySelector("[data-email-close]").addEventListener("click", closeDialog);

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});

document.querySelectorAll("[data-email-enquiry]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    window.emailComposer.open({
      subject: "Enquiry for Dan the Phone",
      lines: ["Hi Dan,", "", "I’d like to ask about:", "", "", "Thanks"],
    });
  });
});
