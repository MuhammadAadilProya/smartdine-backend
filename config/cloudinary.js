import { v2 as cloudinary } from 'cloudinary';

/**
 * Cloudinary ki config lazy hai.
 *
 * ES modules saare imports pehle chalate hain, dotenv.config() baad mein.
 * Agar yahan top-level pe cloudinary.config() likh dete to us waqt
 * process.env khaali hota aur upload chup-chaap fail hota rehta.
 * Isliye pehli upload pe configure karte hain.
 */

let configured = false;

const configure = () => {
  if (configured) return;

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  configured = true;
};

/**
 * Buffer ko Cloudinary pe bhejta hai aur secure URL wapas karta hai.
 * Multer memory mein rakhta hai, disk pe nahi — Render ka free tier
 * restart pe disk saaf kar deta hai.
 */
export const uploadToCloudinary = (buffer, folder = 'smartdine') =>
  new Promise((resolve, reject) => {
    configure();

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });

export default cloudinary;
