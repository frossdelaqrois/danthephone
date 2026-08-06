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
    <p class="email-dialog__intro">Add optional contact details, or continue straight to Gmail and use your signed-in Google account.</p>

    <label class="email-dialog__field">
      <span>Your name <small>(optional)</small></span>
      <input type="text" name="customer_name" autocomplete="name" placeholder="e.g. Sarah Murphy">
    </label>

    <label class="email-dialog__field">
      <span>Your email address <small>(optional)</small></span>
      <input type="email" name="customer_email" autocomplete="email" placeholder="Optional — you@example.com">
    </label>

    <div class="email-dialog__actions">
      <a class="email-dialog__gmail" href="https://mail.google.com/mail/" data-gmail-link>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="gmail-blue" d="M3 6.8 12 13.6V20H5a2 2 0 0 1-2-2Z"></path><path class="gmail-green" d="M21 6.8V18a2 2 0 0 1-2 2h-7v-6.4Z"></path><path class="gmail-red" d="M21 6.8 18.3 5 12 9.8 5.7 5 3 6.8V5.5A2.5 2.5 0 0 1 7 3.5l5 3.8 5-3.8a2.5 2.5 0 0 1 4 2Z"></path><path class="gmail-yellow" d="M3 6.8 5.7 5 12 9.8 18.3 5 21 6.8 12 13.6Z"></path></svg>
        Continue with Gmail
      </a>
      <button class="email-dialog__other" type="submit">
        Use another email app
      </button>
    </div>

    <p class="email-dialog__privacy">
      With Gmail, your signed-in Google account is the reply address. Any details you enter here are only added to the draft. This website does not store them or send anything.
    </p>
  </form>
`;
document.body.append(dialog);

const emailForm = dialog.querySelector("[data-email-form]");
const firstField = dialog.querySelector('[name="customer_name"]');
const gmailLink = dialog.querySelector("[data-gmail-link]");
let draft = null;

function closeDialog() {
  if (dialog.open) dialog.close();
}

function buildBody(name, replyEmail) {
  const contactLines = [];

  if (name) contactLines.push(`Name: ${name}`);
  if (replyEmail) contactLines.push(`Reply email: ${replyEmail}`);
  if (contactLines.length) contactLines.push("");

  return [...contactLines, ...draft.lines].join("\n");
}

function getCustomerDetails() {
  const formData = new FormData(emailForm);
  return {
    name: String(formData.get("customer_name") || "").trim(),
    replyEmail: String(formData.get("customer_email") || "").trim(),
  };
}

function updateGmailLink() {
  if (!draft) return;

  const { name, replyEmail } = getCustomerDetails();
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    tf: "cm",
    to: DAN_EMAIL,
    su: draft.subject,
    body: buildBody(name, replyEmail),
  });

  gmailLink.href = `https://mail.google.com/mail/?${params}`;
}

window.emailComposer = {
  open({ subject, lines }) {
    draft = { subject, lines: [...lines] };
    emailForm.reset();
    gmailLink.href = "https://mail.google.com/mail/";
    dialog.showModal();
    firstField.focus();
  },
};

emailForm.addEventListener("input", updateGmailLink);

gmailLink.addEventListener("click", (event) => {
  if (!emailForm.reportValidity() || !draft) {
    event.preventDefault();
    return;
  }

  updateGmailLink();
  window.setTimeout(closeDialog, 0);
});

emailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!emailForm.reportValidity() || !draft) return;

  const { name, replyEmail } = getCustomerDetails();
  const body = buildBody(name, replyEmail);
  window.location.href = `mailto:${DAN_EMAIL}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(body)}`;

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
