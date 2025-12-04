#!/bin/bash

# AWS BudgetMaster Pro - Deployment Script
# This script deploys the CloudFormation stack with parameters from .env file

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
STACK_NAME=""
STAGE="dev"
REGION="us-east-1"
PROFILE="default"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to load environment variables
load_env() {
    if [ -f "../.env" ]; then
        print_status "Loading environment variables from .env file..."
        export $(grep -v '^#' ../.env | xargs)
    elif [ -f "../.env.example" ]; then
        print_warning ".env file not found. Using .env.example as template."
        print_warning "Please copy .env.example to .env and configure your values."
        export $(grep -v '^#' ../.env.example | xargs)
    else
        print_error "No environment file found. Please create .env file."
        exit 1
    fi
}

# Function to validate required parameters
validate_params() {
    if [ -z "$APP_NAME" ]; then
        print_error "APP_NAME is required in .env file"
        exit 1
    fi
    
    if [ -z "$AWS_REGION" ]; then
        print_error "AWS_REGION is required in .env file"
        exit 1
    fi
    
    STACK_NAME="${APP_NAME}-${STAGE}"
    REGION="$AWS_REGION"
    
    if [ ! -z "$AWS_PROFILE" ]; then
        PROFILE="$AWS_PROFILE"
    fi
}

# Function to check if stack exists
stack_exists() {
    aws cloudformation describe-stacks \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --profile "$PROFILE" \
        --output text \
        --query 'Stacks[0].StackName' 2>/dev/null || echo ""
}

# Function to deploy stack
deploy_stack() {
    local operation=""
    
    if [ -n "$(stack_exists)" ]; then
        operation="update-stack"
        print_status "Updating existing stack: $STACK_NAME"
    else
        operation="create-stack"
        print_status "Creating new stack: $STACK_NAME"
    fi
    
    # Build parameters from environment variables
    local parameters=""
    
    if [ ! -z "$APP_NAME" ]; then
        parameters="$parameters ParameterKey=AppName,ParameterValue=$APP_NAME"
    fi
    
    if [ ! -z "$STAGE" ]; then
        parameters="$parameters ParameterKey=Stage,ParameterValue=$STAGE"
    fi
    
    if [ ! -z "$DOMAIN_NAME" ]; then
        parameters="$parameters ParameterKey=DomainName,ParameterValue=$DOMAIN_NAME"
    fi
    
    if [ ! -z "$LAMBDA_MEMORY_SIZE" ]; then
        parameters="$parameters ParameterKey=LambdaMemorySize,ParameterValue=$LAMBDA_MEMORY_SIZE"
    fi
    
    if [ ! -z "$LAMBDA_TIMEOUT" ]; then
        parameters="$parameters ParameterKey=LambdaTimeout,ParameterValue=$LAMBDA_TIMEOUT"
    fi
    
    if [ ! -z "$ENABLE_XRAY_TRACING" ]; then
        parameters="$parameters ParameterKey=EnableXRayTracing,ParameterValue=$ENABLE_XRAY_TRACING"
    fi
    
    if [ ! -z "$CLOUDWATCH_LOG_RETENTION_DAYS" ]; then
        parameters="$parameters ParameterKey=LogRetentionDays,ParameterValue=$CLOUDWATCH_LOG_RETENTION_DAYS"
    fi
    
    if [ ! -z "$ENABLE_POINT_IN_TIME_RECOVERY" ]; then
        parameters="$parameters ParameterKey=EnablePointInTimeRecovery,ParameterValue=$ENABLE_POINT_IN_TIME_RECOVERY"
    fi
    
    # Execute CloudFormation command
    aws cloudformation $operation \
        --stack-name "$STACK_NAME" \
        --template-body file://cloudformation.yml \
        --parameters $parameters \
        --capabilities CAPABILITY_NAMED_IAM \
        --region "$REGION" \
        --profile "$PROFILE" \
        --tags Key=Application,Value="$APP_NAME" Key=Stage,Value="$STAGE" Key=ManagedBy,Value=CloudFormation
    
    print_status "Waiting for stack operation to complete..."
    
    if [ "$operation" = "create-stack" ]; then
        aws cloudformation wait stack-create-complete \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$PROFILE"
    else
        aws cloudformation wait stack-update-complete \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$PROFILE"
    fi
}

# Function to get stack outputs
get_outputs() {
    print_status "Retrieving stack outputs..."
    
    aws cloudformation describe-stacks \
        --stack-name "$STACK_NAME" \
        --region "$REGION" \
        --profile "$PROFILE" \
        --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' \
        --output table
}

# Function to delete stack
delete_stack() {
    print_warning "This will delete the entire stack: $STACK_NAME"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Deleting stack: $STACK_NAME"
        
        aws cloudformation delete-stack \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$PROFILE"
        
        print_status "Waiting for stack deletion to complete..."
        
        aws cloudformation wait stack-delete-complete \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$PROFILE"
        
        print_success "Stack deleted successfully!"
    else
        print_status "Stack deletion cancelled."
    fi
}

# Function to show help
show_help() {
    echo "AWS BudgetMaster Pro - Deployment Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  deploy    Deploy or update the CloudFormation stack"
    echo "  delete    Delete the CloudFormation stack"
    echo "  outputs   Show stack outputs"
    echo "  status    Show stack status"
    echo "  help      Show this help message"
    echo ""
    echo "Options:"
    echo "  --stage STAGE     Deployment stage (dev, staging, prod)"
    echo "  --region REGION   AWS region"
    echo "  --profile PROFILE AWS profile"
    echo ""
    echo "Environment variables are loaded from .env file in parent directory."
}

# Function to show stack status
show_status() {
    if [ -n "$(stack_exists)" ]; then
        aws cloudformation describe-stacks \
            --stack-name "$STACK_NAME" \
            --region "$REGION" \
            --profile "$PROFILE" \
            --query 'Stacks[0].[StackName,StackStatus,CreationTime,LastUpdatedTime]' \
            --output table
    else
        print_warning "Stack $STACK_NAME does not exist."
    fi
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --stage)
            STAGE="$2"
            shift 2
            ;;
        --region)
            REGION="$2"
            shift 2
            ;;
        --profile)
            PROFILE="$2"
            shift 2
            ;;
        deploy|delete|outputs|status|help)
            COMMAND="$1"
            shift
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Set default command if none provided
if [ -z "$COMMAND" ]; then
    COMMAND="deploy"
fi

# Main execution
case $COMMAND in
    deploy)
        load_env
        validate_params
        print_status "Deploying AWS BudgetMaster Pro..."
        print_status "Stack: $STACK_NAME"
        print_status "Region: $REGION"
        print_status "Profile: $PROFILE"
        deploy_stack
        print_success "Deployment completed successfully!"
        get_outputs
        ;;
    delete)
        load_env
        validate_params
        delete_stack
        ;;
    outputs)
        load_env
        validate_params
        get_outputs
        ;;
    status)
        load_env
        validate_params
        show_status
        ;;
    help)
        show_help
        ;;
    *)
        print_error "Unknown command: $COMMAND"
        show_help
        exit 1
        ;;
esac