import "server-only";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export async function sendVerificationEmail(email: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;

  // Tanpa RESEND_API_KEY, kode dicetak ke terminal dev supaya alur tetap bisa dicoba.
  if (!apiKey) {
    console.log(`[verifikasi] Kode untuk ${email}: ${code}`);
    return;
  }

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "Campus Thrift <onboarding@resend.dev>",
      to: email,
      subject: "Kode verifikasi Campus Thrift",
      text: `Kode verifikasi kamu: ${code}\n\nKode berlaku 10 menit. Abaikan email ini kalau kamu tidak mendaftar.`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend menolak pengiriman (${response.status}).`);
  }
}
