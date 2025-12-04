import { LambdaResponse, APIResponse } from '../types';

export const createResponse = (
  statusCode: number,
  data: APIResponse
): LambdaResponse => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  },
  body: JSON.stringify(data)
});

export const successResponse = (data: any, message?: string): LambdaResponse =>
  createResponse(200, { success: true, data, message });

export const errorResponse = (error: string, statusCode = 400): LambdaResponse =>
  createResponse(statusCode, { success: false, error });

export const notFoundResponse = (message = 'Resource not found'): LambdaResponse =>
  createResponse(404, { success: false, error: message });

export const unauthorizedResponse = (message = 'Unauthorized'): LambdaResponse =>
  createResponse(401, { success: false, error: message });

export const serverErrorResponse = (error: string): LambdaResponse =>
  createResponse(500, { success: false, error });