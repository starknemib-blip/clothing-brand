import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { connectDB } from '@/server/config/db';
import { requireAdmin } from '@/server/lib/auth';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from '@/server/config/cloudinary';
import { ApiError, handleApiError } from '@/server/lib/api';

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 8;

export async function POST(request) {
  try {
    await connectDB();
    await requireAdmin(request);

    const formData = await request.formData();
    const files = formData
      .getAll('images')
      .filter((entry) => entry && typeof entry.arrayBuffer === 'function');

    if (!files.length) {
      throw new ApiError('Please select at least one image to upload.', 400);
    }
    if (files.length > MAX_FILES) {
      throw new ApiError(`Maximum ${MAX_FILES} images can be uploaded at once.`, 400);
    }

    const uploaded = [];
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    for (const file of files) {
      if (!file.type || !file.type.startsWith('image/')) {
        throw new ApiError('Only image files are permitted.', 400);
      }
      if (file.size > MAX_FILE_SIZE) {
        throw new ApiError('Each image must be smaller than 8 MB.', 400);
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const originalName = file.name || 'image.jpg';
      const alt = originalName.replace(/\.[^.]+$/, '');

      if (isCloudinaryConfigured()) {
        const result = await uploadBufferToCloudinary(buffer);
        uploaded.push({
          url: result.secure_url,
          publicId: result.public_id,
          alt,
        });
      } else {
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const ext = path.extname(originalName) || '.jpg';
        const filename = `img-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
        fs.writeFileSync(path.join(uploadDir, filename), buffer);
        uploaded.push({
          url: `/uploads/${filename}`,
          publicId: filename,
          alt,
        });
      }
    }

    return NextResponse.json(
      {
        images: uploaded,
        storage: isCloudinaryConfigured() ? 'cloudinary' : 'local',
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
