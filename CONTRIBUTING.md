# Contributing to AWS BudgetMaster Pro

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- AWS CLI configured
- Git
- Basic knowledge of TypeScript, React, and AWS

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/aws-budgetmaster-pro.git
   cd aws-budgetmaster-pro
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Configure your AWS settings
   ```

4. **Local Development**
   ```bash
   # Start backend (serverless offline)
   cd backend && npm run local
   
   # Start frontend (separate terminal)
   cd frontend && npm run dev
   ```

## 📝 Development Guidelines

### Code Style

- **TypeScript** - Strict mode enabled
- **ESLint** - Follow existing configuration
- **Prettier** - Auto-formatting on save
- **Naming Conventions**:
  - Variables: `camelCase`
  - Functions: `camelCase`
  - Components: `PascalCase`
  - Constants: `UPPER_SNAKE_CASE`

### Commit Messages

Follow conventional commits format:

```
type(scope): description

feat(auth): add JWT token refresh
fix(receipts): handle OCR timeout errors
docs(api): update endpoint documentation
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

## 🧪 Testing

### Running Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

### Test Requirements

- **Unit Tests** - All new functions/components
- **Integration Tests** - API endpoints
- **E2E Tests** - Critical user flows
- **Minimum Coverage** - 80%

### Writing Tests

```typescript
// Example Lambda function test
describe('processReceipt', () => {
  it('should extract merchant from receipt', async () => {
    const mockEvent = createS3Event('test-receipt.jpg');
    const result = await handler(mockEvent);
    expect(result.merchant).toBe('Walmart');
  });
});

// Example React component test
describe('CameraCapture', () => {
  it('should open camera when dialog opens', () => {
    render(<CameraCapture open={true} onClose={jest.fn()} />);
    expect(screen.getByText('Scan Receipt')).toBeInTheDocument();
  });
});
```

## 🏗️ Architecture Guidelines

### Backend (Lambda Functions)

- **Single Responsibility** - One function per endpoint
- **Error Handling** - Consistent error responses
- **Validation** - Use Joi for input validation
- **Logging** - Structured JSON logging
- **Performance** - Optimize cold starts

```typescript
// Good Lambda function structure
export const handler = async (event: LambdaEvent): Promise<LambdaResponse> => {
  try {
    // 1. Validate input
    const { error, value } = schema.validate(JSON.parse(event.body));
    if (error) return errorResponse(error.message);
    
    // 2. Business logic
    const result = await processBusinessLogic(value);
    
    // 3. Return response
    return successResponse(result);
  } catch (error) {
    console.error('Function error:', error);
    return errorResponse('Internal server error', 500);
  }
};
```

### Frontend (React)

- **Component Structure** - Small, focused components
- **State Management** - Zustand for global state
- **API Calls** - React Query for caching
- **Styling** - Material-UI components
- **Accessibility** - WCAG 2.1 AA compliance

```typescript
// Good React component structure
const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  // 1. Hooks at top
  const [state, setState] = useState();
  const { data, loading } = useQuery('key', fetchData);
  
  // 2. Event handlers
  const handleClick = useCallback(() => {
    // Handle click
  }, []);
  
  // 3. Early returns
  if (loading) return <Loading />;
  if (!data) return <NoData />;
  
  // 4. Main render
  return (
    <Box>
      {/* Component JSX */}
    </Box>
  );
};
```

## 📋 Pull Request Process

### Before Submitting

1. **Run Tests** - Ensure all tests pass
2. **Lint Code** - Fix all linting errors
3. **Update Docs** - Update relevant documentation
4. **Test Locally** - Verify changes work end-to-end

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process

1. **Automated Checks** - CI/CD pipeline must pass
2. **Code Review** - At least one maintainer approval
3. **Testing** - Manual testing if needed
4. **Merge** - Squash and merge to main

## 🐛 Bug Reports

### Before Reporting

1. **Search Issues** - Check if already reported
2. **Reproduce** - Ensure bug is reproducible
3. **Environment** - Note your setup details

### Bug Report Template

```markdown
## Bug Description
Clear description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome 91]
- Version: [e.g. 1.0.0]

## Additional Context
Screenshots, logs, etc.
```

## 💡 Feature Requests

### Feature Request Template

```markdown
## Feature Description
Clear description of the feature

## Problem Statement
What problem does this solve?

## Proposed Solution
How should this work?

## Alternatives Considered
Other solutions you've considered

## Additional Context
Mockups, examples, etc.
```

## 📚 Documentation

### Types of Documentation

- **README** - Project overview and setup
- **API Docs** - Endpoint documentation
- **Architecture** - System design docs
- **Deployment** - Deployment guides
- **Contributing** - This document

### Documentation Standards

- **Clear Examples** - Include code samples
- **Up-to-Date** - Keep in sync with code
- **Accessible** - Easy to understand
- **Comprehensive** - Cover all features

## 🏷️ Release Process

### Versioning

We use [Semantic Versioning](https://semver.org/):
- `MAJOR.MINOR.PATCH`
- `1.0.0` - Initial release
- `1.1.0` - New features
- `1.0.1` - Bug fixes

### Release Checklist

1. **Update Version** - package.json files
2. **Update Changelog** - Document changes
3. **Create Release** - GitHub release with notes
4. **Deploy** - Production deployment
5. **Announce** - Notify users of changes

## 🤝 Community

### Code of Conduct

- **Be Respectful** - Treat everyone with respect
- **Be Inclusive** - Welcome all contributors
- **Be Constructive** - Provide helpful feedback
- **Be Patient** - Help others learn

### Getting Help

- **GitHub Issues** - Bug reports and questions
- **Discussions** - General questions and ideas
- **Email** - Direct contact for sensitive issues

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to AWS BudgetMaster Pro! 🎉