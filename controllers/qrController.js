import QRCode from 'qrcode';

/**
 * Ek hi QR poore restaurant ke liye. Table customer checkout pe khud
 * chunta hai — har table ka alag QR banane ki zaroorat nahi, aur table
 * barhane pe naye QR bhi nahi chhapne padte.
 *
 * Data URL database mein save NAHI karte. Woh ~30KB ka base64 hota hai
 * aur GET /api/restaurant public hai — har customer har baar woh download
 * karta, jabke usay dikhta bhi nahi. Banane mein milliseconds lagte hain,
 * to jab maanga jaye tab bana dete hain.
 */

// @desc   Menu ka QR code banao (base64 PNG)
// @route  GET /api/qr   (admin only)
export const getQRCode = async (req, res) => {
  try {
    const base = process.env.CLIENT_URL || 'http://localhost:5173';
    const menuUrl = `${base.replace(/\/$/, '')}/menu`;

    const qrImage = await QRCode.toDataURL(menuUrl, {
      width: 1000, // print pe saaf rahe
      margin: 2,
      errorCorrectionLevel: 'H', // thoda daag lag jaye to bhi scan ho
      color: { dark: '#231a14', light: '#ffffff' },
    });

    res.json({ menuUrl, qrImage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
