import { LambdaEvent, LambdaResponse, User } from '../../types';
import { DatabaseService, getTables } from '../../shared/database';
import { AuthService } from '../../shared/auth';
import { successResponse, errorResponse } from '../../shared/response';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(1).max(50).required(),
  lastName: Joi.string().min(1).max(50).required()
});

export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = registerSchema.validate(body);
    
    if (error) {
      return errorResponse(error.details[0].message);
    }

    const { email, password, firstName, lastName } = value;
    const tables = getTables();

    // Check if user already exists
    const existingUsers = await DatabaseService.query(
      tables.users,
      'EmailIndex',
      'email = :email',
      { ':email': email }
    );

    if (existingUsers.length > 0) {
      return errorResponse('User with this email already exists', 409);
    }

    // Create new user
    const userId = uuidv4();
    const passwordHash = await AuthService.hashPassword(password);
    const now = new Date().toISOString();

    const user: User = {
      userId,
      email,
      firstName,
      lastName,
      passwordHash,
      createdAt: now,
      updatedAt: now
    };

    await DatabaseService.put(tables.users, user);

    // Generate JWT token
    const token = AuthService.generateToken(userId, email);

    // Return user data without password hash
    const { passwordHash: _, ...userResponse } = user;

    return successResponse({
      user: userResponse,
      token
    }, 'User registered successfully');

  } catch (error) {
    console.error('Registration error:', error);
    return errorResponse('Internal server error', 500);
  }
};