# Contributing to DR-AI-Clinic

Thank you for your interest in contributing to DR-AI-Clinic! This document provides guidelines and instructions for contributing.

## Development Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker Desktop (optional, recommended)
- Git

### Getting Started

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/Mini-Project.git
   cd Mini-Project
   ```

2. **Set up the backend**
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   ```

3. **Set up the frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   ```

4. **Run with Docker (recommended)**
   ```bash
   docker-compose up --build
   ```

## Code Style

### Python (Backend)
- Follow PEP 8
- Use type hints
- Maximum line length: 100 characters
- Use `black` for formatting: `black app/`
- Use `isort` for imports: `isort app/`
- Use `flake8` for linting: `flake8 app/`

### TypeScript/React (Frontend)
- Use TypeScript for all new files
- Follow Airbnb React style guide
- Use functional components with hooks
- Format with Prettier: `npm run format`
- Lint with ESLint: `npm run lint`

## Commit Messages

Follow the Conventional Commits specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Build process or auxiliary tool changes

Examples:
```
feat(inference): add batch prediction endpoint
fix(auth): resolve JWT token expiration issue
docs(readme): update installation instructions
```

## Branch Naming

- Feature: `feature/description`
- Bug fix: `fix/description`
- Documentation: `docs/description`
- Refactor: `refactor/description`

## Pull Request Process

1. **Create a new branch** from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, documented code
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**
   ```bash
   # Backend tests
   cd backend
   pytest
   
   # Frontend tests
   cd frontend
   npm test
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: your descriptive message"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Ensure all checks pass

## Testing

### Backend Tests
```bash
cd backend
pytest
pytest --cov=app  # With coverage
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

## Database Migrations

When making changes to database models:

1. **Create a migration**
   ```bash
   cd backend
   alembic revision --autogenerate -m "description of changes"
   ```

2. **Review the generated migration**
   - Check `alembic/versions/` for the new file
   - Verify upgrade and downgrade functions

3. **Test the migration**
   ```bash
   alembic upgrade head
   alembic downgrade -1
   alembic upgrade head
   ```

## Adding Dependencies

### Python Dependencies
```bash
cd backend
pip install package-name
pip freeze > requirements.txt
```

### Node Dependencies
```bash
cd frontend
npm install package-name
# Dependencies are auto-saved to package.json
```

## Code Review Guidelines

When reviewing PRs:
- Check for code quality and style compliance
- Verify tests are included and passing
- Ensure documentation is updated
- Test functionality locally if needed
- Provide constructive feedback

## Reporting Bugs

Use GitHub Issues with the following information:
- Clear, descriptive title
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details (OS, browser, versions)

## Feature Requests

Use GitHub Issues with:
- Clear description of the feature
- Use case and benefits
- Possible implementation approach (optional)

## Questions?

- Open a GitHub Discussion
- Check existing issues and PRs
- Review documentation

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

Thank you for contributing! 🎉
