import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { newPublicId } from '../utils/helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.join(__dirname, '../../uploads');
const useCloud = Boolean(env.cloudinary.name && env.cloudinary.key && env.cloudinary.secret);

if (useCloud) {
  cloudinary.config({ cloud_name: env.cloudinary.name, api_key: env.cloudinary.key, api_secret: env.cloudinary.secret });
} else {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Uploads evidence to Cloudinary, or to local disk when Cloudinary is not configured.
export async function saveEvidence(files = [], req) {
  const out = [];
  for (const file of files) {
    const type = file.mimetype.startsWith('video') ? 'video' : 'image';
    if (useCloud) {
      const url = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: 'maintainiq', resource_type: 'auto' }, (err, r) => (err ? reject(err) : resolve(r.secure_url)))
          .end(file.buffer);
      });
      out.push({ url, type });
    } else {
      const ext = path.extname(file.originalname) || (type === 'video' ? '.mp4' : '.jpg');
      const name = `${newPublicId()}${ext}`;
      fs.writeFileSync(path.join(uploadsDir, name), file.buffer);
      out.push({ url: `${req.protocol}://${req.get('host')}/uploads/${name}`, type });
    }
  }
  return out;
}
