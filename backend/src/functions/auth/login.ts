import { LambdaEvent, LambdaResponse } from '../../types';
import { DatabaseService, getTables } from '../../shared/database';
import { AuthService } from '../../shared/auth';
import { successResponse, errorResponse } from '../../shared/response';
import Joi from 'joi';

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    if (!event.body) {
      return errorResponse('Request body is required');
    }

    const body = JSON.parse(event.body);
    const { error, value } = loginSchema.validate(body);
    
    if (error) {
      return errorResponse(error.details[0].message);
    }

    const { email, password } = value;
    const tables = getTables();

    // Find user by email
    const users = await DatabaseService.query(
      tables.users,
      'EmailIndex',
      'email = :email',
      { ':email': email }
    );

    if (users.length === 0) {
      return errorResponse('Invalid email or password', 401);
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await AuthService.comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      return errorResponse('Invalid email or password', 401);
    }

    // Generate JWT token
    const token = AuthService.generateToken(user.userId, user.email);

    // Return user data without password hash
    const { passwordHash: _, ...userResponse } = user;

    return successResponse({
      user: userResponse,
      token
    }, 'Login successful');

  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Internal server error', 500);
  }
};