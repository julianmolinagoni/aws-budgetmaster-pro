import { AuthService } from '../../shared/auth';

interface AuthorizerEvent {
  type: string;
  authorizationToken: string;
  methodArn: string;
}

interface AuthorizerResponse {
  principalId: string;
  policyDocument: {
    Version: string;
    Statement: Array<{
      Action: string;
      Effect: string;
      Resource: string;
    }>;
  };
  context: {
    userId: string;
    email: string;
  };
}

export const handler = async (event: AuthorizerEvent): Promise<AuthorizerResponse> => {
  try {
    const token = event.authorizationToken?.replace('Bearer ', '');
    
    if (!token) {
      throw new Error('No token provided');
    }

    const decoded = AuthService.verifyToken(token);
    
    if (!decoded) {
      throw new Error('Invalid token');
    }

    return {
      principalId: decoded.userId,
      policyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Action: 'execute-api:Invoke',
            Effect: 'Allow',
            Resource: event.methodArn
          }
        ]
      },
      context: {
        userId: decoded.userId,
        email: decoded.email
      }
    };

  } catch (error) {
    console.error('Authorization error:', error);
    throw new Error('Unauthorized');
  }
};