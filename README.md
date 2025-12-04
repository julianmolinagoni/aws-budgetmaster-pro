# AWS BudgetMaster Pro

A serverless YNAB-style budgeting application with AI-powered receipt scanning built on AWS infrastructure. Features mobile-first PWA design, real-time OCR processing, and intelligent expense categorization.

![AWS BudgetMaster Pro](docs/architecture-diagram.png)

## 🚀 Features

### Core Budgeting (YNAB-Style)
- **Zero-Based Budgeting** - Assign every dollar before spending
- **Envelope Method** - Allocate money to specific categories
- **Real-Time Balance Updates** - Instant feedback on spending
- **Goal Tracking** - Savings goals and debt payoff planning
- **Month-to-Month Rollover** - Unspent budget handling

### AI-Powered Receipt Processing
- **Mobile Camera Integration** - Take photos with phone camera
- **AWS Textract OCR** - Extract merchant, amount, date, and items
- **ML Categorization** - AWS Comprehend for intelligent categorization
- **Confidence Scoring** - Manual review for low-confidence extractions
- **Auto-Transaction Creation** - Seamless receipt-to-transaction flow

### Cross-Device Experience
- **Progressive Web App** - Works on mobile and desktop
- **Real-Time Sync** - DynamoDB with instant updates
- **Responsive Design** - Optimized for phone and computer
- **Offline Capability** - Works without internet connection

### Advanced Analytics
- **Spending Insights** - ML-powered spending pattern analysis
- **Budget Predictions** - Forecast monthly spending trends
- **Anomaly Detection** - Unusual spending pattern alerts
- **Custom Reports** - Detailed financial analysis

## 🏗️ Architecture

### Serverless AWS Stack
- **AWS Lambda** - All business logic and API endpoints
- **API Gateway** - RESTful API with CORS support
- **DynamoDB** - NoSQL database with global secondary indexes
- **S3** - Receipt image storage with lifecycle policies
- **CloudFront** - Global CDN for fast content delivery

### AI/ML Services
- **AWS Textract** - Document text extraction and analysis
- **AWS Comprehend** - Natural language processing and categorization
- **Custom ML Models** - SageMaker for advanced predictions
- **Real-Time Processing** - S3 event-triggered Lambda functions

### Security & Compliance
- **JWT Authentication** - Secure user sessions
- **IAM Roles** - Least-privilege access control
- **Encryption** - At-rest and in-transit data protection
- **VPC Integration** - Network isolation for sensitive operations

## 📋 Prerequisites

- **AWS Account** with appropriate permissions
- **Node.js 18+** for local development
- **AWS CLI** configured with credentials
- **Docker** (optional, for local DynamoDB)

## 🚀 Quick Start

### 1. Environment Setup
```bash
# Clone the repository
git clone https://github.com/julianmolinagoni/aws-budgetmaster-pro.git
cd aws-budgetmaster-pro

# Copy environment template
cp .env.example .env

# Configure your AWS settings in .env
nano .env
```

### 2. Deploy Infrastructure
```bash
# Deploy CloudFormation stack
cd infrastructure
chmod +x deploy.sh
./deploy.sh deploy --stage dev

# Or deploy manually
aws cloudformation create-stack \
  --stack-name aws-budgetmaster-pro-dev \
  --template-body file://cloudformation.yml \
  --capabilities CAPABILITY_NAMED_IAM
```

### 3. Deploy Backend
```bash
# Install dependencies
cd ../backend
npm install

# Deploy serverless functions
npm run deploy:dev
```

### 4. Deploy Frontend
```bash
# Install and build frontend
cd ../frontend
npm install
npm run build

# Deploy to S3/CloudFront
npm run deploy:dev
```

## 🛠️ Development

### Local Development Setup
```bash
# Start local DynamoDB (optional)
docker run -p 8000:8000 amazon/dynamodb-local

# Start serverless offline
cd backend
npm run local

# Start frontend development server
cd ../frontend
npm start
```

### Environment Configuration
Key environment variables in `.env`:

```bash
# AWS Configuration
AWS_REGION=us-east-1
AWS_PROFILE=default

# Application Settings
APP_NAME=aws-budgetmaster-pro
STAGE=dev
DOMAIN_NAME=budgetmaster.yourdomain.com

# Lambda Configuration
LAMBDA_MEMORY_SIZE=512
LAMBDA_TIMEOUT=30

# Security
JWT_SECRET=your-super-secret-key
ENABLE_XRAY_TRACING=true
```

## 📊 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile

### Accounts Management
- `GET /accounts` - List user accounts
- `POST /accounts` - Create new account
- `PUT /accounts/{id}` - Update account
- `DELETE /accounts/{id}` - Delete account

### Transactions
- `GET /transactions` - List transactions with filtering
- `POST /transactions` - Create transaction
- `PUT /transactions/{id}` - Update transaction
- `DELETE /transactions/{id}` - Delete transaction

### Budgets (YNAB-Style)
- `GET /budgets` - Get budget for current month
- `POST /budgets` - Create budget category
- `PUT /budgets/{id}` - Update budget allocation
- `GET /budgets/insights` - Get budget insights

### Receipt Processing
- `POST /receipts/upload` - Upload receipt image
- `GET /receipts` - List processed receipts
- `GET /receipts/{id}` - Get receipt details
- `PUT /receipts/{id}` - Update receipt categorization

### Analytics
- `GET /analytics/insights` - Get spending insights
- `GET /analytics/trends` - Get spending trends
- `GET /analytics/predictions` - Get budget predictions

## 🧠 ML/AI Features

### Receipt Processing Pipeline
1. **Image Upload** → S3 bucket with event trigger
2. **OCR Processing** → AWS Textract extracts text
3. **Data Parsing** → Custom algorithms extract structured data
4. **ML Categorization** → AWS Comprehend classifies expenses
5. **Confidence Scoring** → Determines if manual review needed
6. **Auto-Transaction** → Creates transaction if high confidence

### Intelligent Categorization
- **Merchant Recognition** - Database of known merchants
- **Item-Level Analysis** - Categorize individual receipt items
- **Learning System** - Improves with user corrections
- **Custom Categories** - User-defined category mapping

### Spending Insights
- **Anomaly Detection** - Unusual spending patterns
- **Trend Analysis** - Month-over-month comparisons
- **Budget Predictions** - ML-powered forecasting
- **Savings Opportunities** - Automated recommendations

## 🔧 Deployment Options

### Development
```bash
./deploy.sh deploy --stage dev
```

### Staging
```bash
./deploy.sh deploy --stage staging
```

### Production
```bash
./deploy.sh deploy --stage prod
```

### Custom Domain
```bash
# Configure domain in .env
DOMAIN_NAME=budgetmaster.yourdomain.com

# Deploy with custom domain
./deploy.sh deploy --stage prod
```

## 📈 Monitoring & Observability

### CloudWatch Integration
- **Lambda Metrics** - Function duration, errors, invocations
- **API Gateway Metrics** - Request count, latency, errors
- **DynamoDB Metrics** - Read/write capacity, throttling
- **Custom Metrics** - Business-specific KPIs

### X-Ray Tracing
- **End-to-End Tracing** - Request flow visualization
- **Performance Analysis** - Identify bottlenecks
- **Error Analysis** - Debug failed requests
- **Service Map** - Understand service dependencies

### Logging Strategy
- **Structured Logging** - JSON format for easy parsing
- **Log Aggregation** - CloudWatch Logs with retention policies
- **Error Tracking** - Automated error notifications
- **Audit Trail** - Financial transaction logging

## 💰 Cost Analysis & Optimization

### **Estimated Monthly Costs**

#### **Personal Use (1 User, 100 receipts/month)**
- **Lambda Functions**: $0.50 (2M requests, 512MB, 5s avg)
- **DynamoDB**: $2.00 (25 WCU, 25 RCU, 1GB storage)
- **S3 Storage**: $1.00 (10GB receipts, 1,000 requests)
- **Textract**: $15.00 (100 pages OCR)
- **API Gateway**: $0.35 (10K requests)
- **CloudWatch**: $0.50 (logs and metrics)
- **Data Transfer**: $0.20 (minimal)
- **Total: ~$19.55/month**

#### **Small Business (10 Users, 1,000 receipts/month)**
- **Lambda Functions**: $5.00 (20M requests)
- **DynamoDB**: $15.00 (100 WCU, 100 RCU, 10GB storage)
- **S3 Storage**: $8.00 (100GB receipts, 10K requests)
- **Textract**: $150.00 (1,000 pages OCR)
- **API Gateway**: $3.50 (100K requests)
- **CloudWatch**: $2.00 (increased logging)
- **Data Transfer**: $1.00
- **Total: ~$184.50/month**

#### **Enterprise (100 Users, 10,000 receipts/month)**
- **Lambda Functions**: $45.00 (200M requests)
- **DynamoDB**: $120.00 (500 WCU, 500 RCU, 100GB storage)
- **S3 Storage**: $60.00 (1TB receipts, 100K requests)
- **Textract**: $1,500.00 (10,000 pages OCR)
- **API Gateway**: $35.00 (1M requests)
- **CloudWatch**: $10.00 (detailed monitoring)
- **Data Transfer**: $5.00
- **CloudFront CDN**: $15.00 (global distribution)
- **Total: ~$1,790.00/month**

### **Cost Breakdown by Service**

| Service | Personal | Small Business | Enterprise | Primary Cost Driver |
|---------|----------|----------------|------------|--------------------|
| **Textract OCR** | 77% | 81% | 84% | Pages processed |
| **DynamoDB** | 10% | 8% | 7% | Read/Write capacity |
| **S3 Storage** | 5% | 4% | 3% | Receipt images |
| **Lambda** | 3% | 3% | 3% | Function executions |
| **API Gateway** | 2% | 2% | 2% | API requests |
| **Other** | 3% | 2% | 1% | Logs, monitoring |

### **Cost Optimization Strategies**

#### **Immediate Savings (0-30% reduction)**
- **Reserved Capacity** - DynamoDB reserved capacity for predictable workloads
- **S3 Lifecycle Policies** - Move old receipts to cheaper storage classes
- **Lambda Memory Optimization** - Right-size memory allocation
- **CloudWatch Log Retention** - Reduce log retention periods

#### **Advanced Optimizations (30-50% reduction)**
- **Textract Alternatives** - Use Amazon Rekognition for simpler receipts
- **Batch Processing** - Process multiple receipts together
- **Caching Strategy** - Cache frequent API responses
- **Regional Optimization** - Deploy in lowest-cost regions

#### **Smart Usage Patterns**
```typescript
// Cost-aware receipt processing
if (confidence < 0.7) {
  // Skip expensive Textract for low-quality images
  return manualEntryPrompt();
}

// Batch small receipts for better Textract pricing
if (receiptSize < 1MB) {
  addToBatch(receipt);
} else {
  processImmediately(receipt);
}
```

### **ROI Analysis**

#### **Cost vs Manual Processing**
- **Manual Receipt Entry**: 5 minutes × $15/hour = $1.25 per receipt
- **Automated Processing**: $0.15 per receipt (including all AWS costs)
- **Savings**: $1.10 per receipt (88% cost reduction)
- **Break-even**: 18 receipts/month for personal use

#### **Scalability Economics**
- **Fixed Costs**: Nearly zero (no servers, licenses)
- **Variable Costs**: Linear scaling with usage
- **Marginal Cost**: Decreases with volume (bulk pricing)
- **Global Reach**: No additional infrastructure investment

### **Serverless Cost Benefits**
- **Pay-per-Use** - Only pay for actual usage, not idle time
- **Auto-Scaling** - No over-provisioning costs
- **No Server Management** - Zero infrastructure overhead
- **Granular Billing** - Pay per request/execution
- **Built-in Redundancy** - No additional HA costs

## 🔒 Security

### Data Protection
- **Encryption at Rest** - DynamoDB and S3 encryption
- **Encryption in Transit** - HTTPS/TLS for all communications
- **Key Management** - AWS KMS for encryption keys
- **Data Retention** - Automated data lifecycle policies

### Access Control
- **IAM Roles** - Least-privilege access principles
- **JWT Tokens** - Secure user authentication
- **API Rate Limiting** - Prevent abuse and attacks
- **CORS Configuration** - Secure cross-origin requests

### Compliance
- **PCI DSS** - Payment card industry standards
- **SOC 2** - Security and availability controls
- **GDPR** - Data privacy and user rights
- **Audit Logging** - Comprehensive activity tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨💻 Author

**Julian Molina-Goni** - [GitHub](https://github.com/julianmolinagoni)

## 🙏 Acknowledgments

- AWS for providing excellent serverless infrastructure
- YNAB for inspiring the budgeting methodology
- The open-source community for amazing tools and libraries

---

*Built with ❤️ using AWS Serverless Technologies*