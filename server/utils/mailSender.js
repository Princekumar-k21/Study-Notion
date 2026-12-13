module.exports = async (email, title, body) => {
  const { BREVO_API_KEY, MAIL_USER, MAIL_HOST, MAIL_PASS } = process.env;
  if (BREVO_API_KEY && MAIL_USER) {
    const result = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {"api-key": BREVO_API_KEY, "Content-Type": "application/json"},
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        sender: {name: "StudyNotion", email: MAIL_USER},
        to: [{email}], subject: title, htmlContent: body
      })
    });
    if (!result.ok) throw new Error("Email delivery failed: " + result.status);
    return {response: (await result.json()).messageId};
  }
  if (!MAIL_HOST || !MAIL_USER || !MAIL_PASS) throw new Error("Email service not configured");
  return require("nodemailer").createTransport({
    host: MAIL_HOST, auth: {user: MAIL_USER, pass: MAIL_PASS}
  }).sendMail({from: MAIL_USER, to: email, subject: title, html: body});
};
