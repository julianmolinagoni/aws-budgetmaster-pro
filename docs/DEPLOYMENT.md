# Deployment Guide

## Prerequisites

1. **AWS Account** with administrative permissions
2. **AWS CLI** installed and configured
3. **Node.js 18+** installed
4. **Git** for version control

## Step-by-Step Deployment

### 1. Clone and Setup

```bash
git clone https://github.com/julianmolinagoni/aws-budgetmaster-pro.git
cd aws-budgetmaster-pro
cp .env.example .env
```

### 2. Configure Environment

Edit `.env` file with your settings:

```bash
# Required Settings
AWS_REGION=us-east-1
AWS_PROFILE=default
APP_NAME=aws-budgetmaster-pro
STAGE=dev
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Optional Settings
DOMAIN_NAME=budgetmaster.yourdomain.com
LAMBDA_MEMORY_SIZE=512
ENABLE_XRAY_TRACING=true
```

### 3. Deploy Infrastructure

```bash
cd infrastructure
chmod +x deploy.sh
./deploy.sh deploy --stage dev
```

### 4. Deploy Backend Functions

```bash
cd ../backend
npm install
npm run build
npm run deploy:dev
```

### 5. Deploy Frontend

```bash
cd ../frontend
npm install
npm run build
npm run deploy:dev
```

### 6. Verify Deployment

```bash
# Check stack status
./infrastructure/deploy.sh status

# Get API endpoint
aws cloudformation describe-stacks \
  --stack-name aws-budgetmaster-pro-dev \
  --query 'Stacks[0].Outputs'
```

## Production Deployment

### 1. Update Environment

```bash
# Set production values in .env
STAGE=prod
DOMAIN_NAME=budgetmaster.yourdomain.com
ENABLE_POINT_IN_TIME_RECOVERY=true
CLOUDWATCH_LOG_RETENTION_DAYS=30
```

### 2. Deploy Production Stack

```bash
./infrastructure/deploy.sh deploy --stage prod
npm run deploy:prod  # Backend
npm run deploy:prod  # Frontend
```

## Troubleshooting

### Common Issues

1. **Permission Denied**
   ```bash
   # Ensure AWS CLI is configured
   aws sts get-caller-identity
   ```

2. **Stack Creation Failed**
   ```bash
   # Check CloudFormation events
   aws cloudformation describe-stack-events \
     --stack-name aws-budgetmaster-pro-dev
   ```

3. **Lambda Deployment Failed**
   ```bash
   # Check function logs
   aws logs describe-log-groups \
     --log-group-name-prefix /aws/lambda/aws-budgetmaster-pro
   ```

### Cleanup

```bash
# Delete entire stack
./infrastructure/deploy.sh delete
```

## Monitoring

### CloudWatch Dashboards

Access AWS Console → CloudWatch → Dashboards to monitor:
- Lambda function metrics
- API Gateway performance
- DynamoDB usage
- Cost and billing

### Logs

```bash
# View Lambda logs
aws logs tail /aws/lambda/aws-budgetmaster-pro-process-receipt-dev --follow

# View API Gateway logs
aws logs tail /aws/apigateway/aws-budgetmaster-pro-dev --follow
```