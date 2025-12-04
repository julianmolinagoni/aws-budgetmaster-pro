import { S3Event } from 'aws-lambda';
import { TextractClient, DetectDocumentTextCommand, AnalyzeDocumentCommand } from '@aws-sdk/client-textract';
import { ComprehendClient, ClassifyDocumentCommand } from '@aws-sdk/client-comprehend';
import { DatabaseService, getTables } from '../../shared/database';
import { Receipt, ReceiptItem, MLPrediction, Transaction } from '../../types';
import { v4 as uuidv4 } from 'uuid';

const textractClient = new TextractClient({ region: process.env.REGION });
const comprehendClient = new ComprehendClient({ region: process.env.REGION });

export const handler = async (event: S3Event) => {
  console.log('Processing receipt upload:', JSON.stringify(event, null, 2));

  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
    
    try {
      const [userId, filename] = key.split('/');
      const receiptId = filename.split('.')[0];

      await updateReceiptStatus(receiptId, 'processing');

      const ocrData = await processWithTextract(bucket, key);
      const mlPrediction = await categorizeWithML(ocrData.merchant, ocrData.items);

      await updateReceiptWithOCR(receiptId, {
        ...ocrData,
        category: mlPrediction.category,
        confidence: Math.min(ocrData.confidence, mlPrediction.confidence)
      });

      if (ocrData.confidence > 0.8 && mlPrediction.confidence > 0.7) {
        await createTransactionFromReceipt(userId, receiptId, ocrData, mlPrediction);
      }

      console.log(`Successfully processed receipt ${receiptId}`);
    } catch (error) {
      console.error('Error processing receipt:', error);
      
      const receiptId = key.split('/')[1]?.split('.')[0];
      if (receiptId) {
        await updateReceiptStatus(receiptId, 'failed');
      }
    }
  }
};

async function processWithTextract(bucket: string, key: string) {
  const command = new AnalyzeDocumentCommand({
    Document: {
      S3Object: { Bucket: bucket, Name: key }
    },
    FeatureTypes: ['FORMS', 'TABLES']
  });

  const response = await textractClient.send(command);
  const blocks = response.Blocks || [];
  const textBlocks = blocks.filter(block => block.BlockType === 'LINE');
  const text = textBlocks.map(block => block.Text).join('\n');

  const merchant = extractMerchant(text);
  const amount = extractAmount(text);
  const date = extractDate(text);
  const items = extractItems(blocks);

  return {
    merchant,
    amount,
    date,
    items,
    confidence: calculateConfidence(merchant, amount, date),
    rawText: text
  };
}

function extractMerchant(text: string): string {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  const skipPatterns = /^(receipt|thank you|welcome|store|location)/i;
  
  for (const line of lines.slice(0, 5)) {
    if (!skipPatterns.test(line) && line.length > 3 && line.length < 50) {
      return line.trim();
    }
  }
  
  return lines[0]?.trim() || 'Unknown Merchant';
}

function extractAmount(text: string): number {
  const totalPatterns = [
    /total[:\s]*\$?(\d+\.?\d*)/i,
    /amount[:\s]*\$?(\d+\.?\d*)/i,
    /\$(\d+\.\d{2})/g
  ];

  for (const pattern of totalPatterns) {
    const match = text.match(pattern);
    if (match) {
      const amount = parseFloat(match[1]);
      if (amount > 0 && amount < 10000) {
        return amount;
      }
    }
  }

  const amounts = text.match(/\$(\d+\.\d{2})/g);
  if (amounts) {
    const values = amounts.map(a => parseFloat(a.replace('$', '')));
    return Math.max(...values);
  }

  return 0;
}

function extractDate(text: string): string {
  const datePatterns = [
    /(\d{1,2}\/\d{1,2}\/\d{2,4})/,
    /(\d{1,2}-\d{1,2}-\d{2,4})/,
    /(\d{4}-\d{2}-\d{2})/
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      return new Date(match[1]).toISOString().split('T')[0];
    }
  }

  return new Date().toISOString().split('T')[0];
}

function extractItems(blocks: any[]): ReceiptItem[] {
  const items: ReceiptItem[] = [];
  const lineBlocks = blocks.filter(block => block.BlockType === 'LINE');

  for (const block of lineBlocks) {
    const text = block.Text || '';
    const itemMatch = text.match(/^(.+?)\s+\$?(\d+\.?\d*)$/);
    
    if (itemMatch) {
      const [, description, priceStr] = itemMatch;
      const amount = parseFloat(priceStr);
      
      if (amount > 0 && amount < 1000 && description.length > 2) {
        items.push({
          description: description.trim(),
          amount,
          category: 'uncategorized'
        });
      }
    }
  }

  return items.slice(0, 20);
}

function calculateConfidence(merchant: string, amount: number, date: string): number {
  let confidence = 0;
  if (merchant && merchant !== 'Unknown Merchant') confidence += 0.4;
  if (amount > 0) confidence += 0.4;
  if (date) confidence += 0.2;
  return confidence;
}

async function categorizeWithML(merchant: string, items: ReceiptItem[]): Promise<MLPrediction> {
  try {
    const category = categorizeByRules(merchant, items);
    return {
      category,
      confidence: 0.8,
      reasoning: `Categorized based on merchant: ${merchant}`
    };
  } catch (error) {
    console.error('ML categorization error:', error);
    return {
      category: 'uncategorized',
      confidence: 0.5,
      reasoning: 'Default categorization due to ML error'
    };
  }
}

function categorizeByRules(merchant: string, items: ReceiptItem[]): string {
  const merchantLower = merchant.toLowerCase();
  
  if (merchantLower.includes('grocery') || merchantLower.includes('market') || 
      merchantLower.includes('walmart') || merchantLower.includes('target')) {
    return 'groceries';
  }
  
  if (merchantLower.includes('restaurant') || merchantLower.includes('cafe') ||
      merchantLower.includes('starbucks') || merchantLower.includes('mcdonald')) {
    return 'dining';
  }
  
  if (merchantLower.includes('gas') || merchantLower.includes('shell') ||
      merchantLower.includes('exxon')) {
    return 'transportation';
  }
  
  if (merchantLower.includes('pharmacy') || merchantLower.includes('cvs') ||
      merchantLower.includes('walgreens')) {
    return 'healthcare';
  }
  
  return 'miscellaneous';
}

async function updateReceiptStatus(receiptId: string, status: string) {
  const tables = getTables();
  await DatabaseService.update(
    tables.receipts,
    { receiptId },
    'SET processingStatus = :status, updatedAt = :updatedAt',
    {
      ':status': status,
      ':updatedAt': new Date().toISOString()
    }
  );
}

async function updateReceiptWithOCR(receiptId: string, ocrData: any) {
  const tables = getTables();
  await DatabaseService.update(
    tables.receipts,
    { receiptId },
    'SET ocrData = :ocrData, processingStatus = :status, updatedAt = :updatedAt',
    {
      ':ocrData': ocrData,
      ':status': 'completed',
      ':updatedAt': new Date().toISOString()
    }
  );
}

async function createTransactionFromReceipt(
  userId: string, 
  receiptId: string, 
  ocrData: any, 
  mlPrediction: MLPrediction
) {
  const tables = getTables();
  
  const transaction: Transaction = {
    transactionId: uuidv4(),
    userId,
    accountId: 'default',
    amount: -Math.abs(ocrData.amount),
    description: `${ocrData.merchant} - Auto-imported from receipt`,
    category: mlPrediction.category,
    date: ocrData.date,
    type: 'expense',
    receiptId,
    isReconciled: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  await DatabaseService.put(tables.transactions, transaction);
}