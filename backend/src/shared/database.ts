import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({ region: process.env.REGION });
const docClient = DynamoDBDocumentClient.from(client);

export class DatabaseService {
  static async get(tableName: string, key: Record<string, any>) {
    try {
      const command = new GetCommand({
        TableName: tableName,
        Key: key
      });
      const result = await docClient.send(command);
      return result.Item;
    } catch (error) {
      console.error('Database get error:', error);
      throw error;
    }
  }

  static async put(tableName: string, item: Record<string, any>) {
    try {
      const command = new PutCommand({
        TableName: tableName,
        Item: item
      });
      await docClient.send(command);
      return item;
    } catch (error) {
      console.error('Database put error:', error);
      throw error;
    }
  }

  static async query(
    tableName: string,
    indexName: string | undefined,
    keyConditionExpression: string,
    expressionAttributeValues: Record<string, any>,
    expressionAttributeNames?: Record<string, string>
  ) {
    try {
      const command = new QueryCommand({
        TableName: tableName,
        IndexName: indexName,
        KeyConditionExpression: keyConditionExpression,
        ExpressionAttributeValues: expressionAttributeValues,
        ExpressionAttributeNames: expressionAttributeNames
      });
      const result = await docClient.send(command);
      return result.Items || [];
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  static async update(
    tableName: string,
    key: Record<string, any>,
    updateExpression: string,
    expressionAttributeValues: Record<string, any>,
    expressionAttributeNames?: Record<string, string>
  ) {
    try {
      const command = new UpdateCommand({
        TableName: tableName,
        Key: key,
        UpdateExpression: updateExpression,
        ExpressionAttributeValues: expressionAttributeValues,
        ExpressionAttributeNames: expressionAttributeNames,
        ReturnValues: 'ALL_NEW'
      });
      const result = await docClient.send(command);
      return result.Attributes;
    } catch (error) {
      console.error('Database update error:', error);
      throw error;
    }
  }

  static async delete(tableName: string, key: Record<string, any>) {
    try {
      const command = new DeleteCommand({
        TableName: tableName,
        Key: key
      });
      await docClient.send(command);
      return true;
    } catch (error) {
      console.error('Database delete error:', error);
      throw error;
    }
  }
}

// Table name helpers
export const getTables = () => ({
  users: process.env.USERS_TABLE!,
  accounts: process.env.ACCOUNTS_TABLE!,
  transactions: process.env.TRANSACTIONS_TABLE!,
  budgets: process.env.BUDGETS_TABLE!,
  receipts: process.env.RECEIPTS_TABLE!
});