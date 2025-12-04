import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { LambdaEvent, LambdaResponse, Receipt } from '../../types';
import { DatabaseService, getTables } from '../../shared/database';
import { AuthService } from '../../shared/auth';
import { successResponse, errorResponse, unauthorizedResponse } from '../../shared/response';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';

const s3Client = new S3Client({ region: process.env.REGION });

const uploadSchema = Joi.object({
  filename: Joi.string().required(),
  contentType: Joi.string().valid('image/jpeg', 'image/png', 'image/jpg').required()
});

export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    const user = AuthService.getUserFromEvent(event);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = uploadSchema.validate(body);
    
    if (error) {
      return errorResponse(error.details[0].message);
    }

    const { filename, contentType } = value;
    const receiptId = uuidv4();
    const s3Key = `${user.userId}/${receiptId}.${filename.split('.').pop()}`;
    const bucketName = process.env.RECEIPTS_BUCKET!;

    // Generate presigned URL for upload
    const putCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: s3Key,
      ContentType: contentType,
      Metadata: {
        userId: user.userId,
        receiptId: receiptId,
        originalFilename: filename
      }
    });

    const uploadUrl = await getSignedUrl(s3Client, putCommand, { expiresIn: 300 }); // 5 minutes

    // Create receipt record in database
    const tables = getTables();
    const now = new Date().toISOString();

    const receipt: Receipt = {
      receiptId,
      userId: user.userId,
      s3Key,
      originalFilename: filename,
      processingStatus: 'pending',
      createdAt: now,
      updatedAt: now
    };

    await DatabaseService.put(tables.receipts, receipt);

    return successResponse({
      receiptId,
      uploadUrl,
      receipt
    }, 'Upload URL generated successfully');

  } catch (error) {
    console.error('Upload receipt error:', error);
    return errorResponse('Internal server error', 500);
  }
};