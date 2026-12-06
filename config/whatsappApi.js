/**
 * Meta WhatsApp Cloud API ki settings.
 *
 * Koi npm package nahi chahiye — Node 18+ mein fetch built-in hai.
 * Meta ko seedha HTTP call jata hai.
 *
 * Values Meta App Dashboard → WhatsApp → API Setup se milti hain:
 *   WHATSAPP_PHONE_NUMBER_ID  → "From" ke neeche "Phone number ID"
 *                                (number khud nahi, uska ID)
 *   WHATSAPP_ACCESS_TOKEN     → "Temporary access token", ya behtar:
 *                                System User ka permanent token
 *   WHATSAPP_API_VERSION      → optional. API Setup page ke sample curl
 *                                mein jo version dikhe wahi daal do.
 */

let warned = false;

export const getWhatsAppConfig = () => {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const version = process.env.WHATSAPP_API_VERSION || 'v23.0';

  if (!phoneNumberId || !accessToken) {
    if (!warned) {
      console.warn(
        '[whatsapp] WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN missing — alerts band hain'
      );
      warned = true;
    }
    return null;
  }

  return {
    accessToken,
    url: `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
  };
};
