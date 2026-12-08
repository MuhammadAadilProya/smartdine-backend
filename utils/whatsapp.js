import { getWhatsAppConfig } from '../config/whatsappApi.js';
import Restaurant from '../models/Restaurant.js';

/**
 * Naya order aane pe restaurant ke WhatsApp pe alert.
 *
 * Do raste support karta hai — .env ke hisaab se khud chun leta hai:
 *
 *   callmebot  CALLMEBOT_APIKEY set ho to. Free relay, 2 minute ka setup,
 *              koi business verification nahi. Demo ke liye.
 *
 *   meta       Meta WhatsApp Cloud API — official. Test number se delivery
 *              aksar rukti hai jab tak business verify na ho; production
 *              number ke saath theek chalti hai.
 *
 * Message mein customer ki koi cheez nahi — na naam, na number.
 * Sirf table, items aur total.
 */

/**
 * Admin kuch bhi likh sakta hai — "0300 1234567", "+92 300 1234567",
 * "923001234567". Teeno ko 923001234567 banate hain (bina +).
 * Leading 0 ko Pakistan maan lete hain.
 */
const normalizeNumber = (raw) => {
  if (!raw) return null;

  let n = String(raw).replace(/[\s\-()./+]/g, '');
  if (!n) return null;

  if (n.startsWith('00')) n = n.slice(2);
  else if (n.startsWith('0')) n = `92${n.slice(1)}`;

  return /^\d{10,15}$/.test(n) ? n : null;
};

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
  });

/**
 * "2× Zinger Burger (Large)" + add-ons apni line pe.
 * Size aur add-ons ke baghair cook ko pata nahi chalta kya banana hai.
 */
const linesFor = (item) => {
  const head = `${item.quantity}× ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''}`;
  const extras = (item.addons ?? []).map((a) => `   + ${a.label}`);
  return [head, ...extras];
};

const buildAlert = (order) =>
  [
    `New order — Table ${order.tableNumber}`,
    '',
    ...order.items.flatMap(linesFor),
    '',
    `Total: Rs ${order.totalPrice}`,
    `#${order._id.toString().slice(-6)} · ${formatTime(order.createdAt ?? Date.now())}`,
  ].join('\n');

/* ── CallMeBot ────────────────────────────────────────── */

const sendViaCallMeBot = async (to, body) => {
  const apikey = process.env.CALLMEBOT_APIKEY;

  const url =
    `https://api.callmebot.com/whatsapp.php` +
    `?phone=%2B${to}` +
    `&text=${encodeURIComponent(body)}` +
    `&apikey=${encodeURIComponent(apikey)}`;

  const response = await fetch(url, { signal: AbortSignal.timeout?.(15000) });
  const text = (await response.text()).trim();

  // CallMeBot plain text wapas karta hai, JSON nahi
  if (!response.ok || /error|invalid|not allowed/i.test(text)) {
    throw new Error(text.slice(0, 200) || `HTTP ${response.status}`);
  }
};

/* ── Meta Cloud API ───────────────────────────────────── */

const explainMeta = (code) => {
  if (code === 131047) return '24-ghante ki window band — phone se business number ko message bhejo';
  if (code === 131030) return 'Number Meta ki allowed list mein nahi — API Setup pe add karo';
  if (code === 190) return 'Access token expire — System User ka permanent token banao';
  if (code === 100) return 'Phone number ID ya request ghalat hai';
  return null;
};

const sendViaMeta = async (to, body) => {
  const config = getWhatsAppConfig();
  if (!config) throw new Error('Meta ki settings .env mein nahi');

  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { preview_url: false, body },
    }),
    signal: AbortSignal.timeout?.(10000),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const code = data?.error?.code;
    const hint = explainMeta(code);
    throw new Error(
      `code ${code ?? '?'}: ${data?.error?.message || `HTTP ${response.status}`}` +
        (hint ? ` → ${hint}` : '')
    );
  }
};

/* ── Public ───────────────────────────────────────────── */

let warned = false;

const pickProvider = () => {
  const explicit = process.env.WHATSAPP_PROVIDER;
  if (explicit) return explicit.toLowerCase();
  if (process.env.CALLMEBOT_APIKEY) return 'callmebot';
  return 'meta';
};

/**
 * Isko await mat karna. Order ka response pehle jaata hai.
 * Yeh function kabhi throw nahi karta — order kabhi iski wajah se nahi rukta.
 */
export const notifyNewOrder = async (order) => {
  try {
    const provider = pickProvider();

    if (provider === 'callmebot' && !process.env.CALLMEBOT_APIKEY) {
      if (!warned) {
        console.warn('[whatsapp] CALLMEBOT_APIKEY missing — alerts band hain');
        warned = true;
      }
      return;
    }

    const restaurant = await Restaurant.findOne().select('whatsappNumber');
    const to = normalizeNumber(restaurant?.whatsappNumber);

    if (!to) {
      console.warn('[whatsapp] Settings mein WhatsApp number set nahi (ya format ghalat) — skip');
      return;
    }

    const body = buildAlert(order);

    if (provider === 'callmebot') await sendViaCallMeBot(to, body);
    else await sendViaMeta(to, body);

    console.log(`[whatsapp] alert bheja (${provider}) — order ${order._id} → ${to}`);
  } catch (error) {
    console.error(`[whatsapp] alert fail: ${error.message}`);
  }
};
