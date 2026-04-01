---
name: start-feature
description: Initialize a new chat system feature with proper structure, tests, and implementation
disable-model-invocation: true
argument-hint: <feature-name>
---

# Start New Feature: $ARGUMENTS

Follow these steps to implement the feature:

## 1. Planning
- Understand the feature requirements
- Identify affected components (API, WebSocket, database, UI)
- List dependencies on existing code
- Consider edge cases and error scenarios

## 2. Create Structure
Create appropriate files based on the feature type:

For backend features:
```
src/
  features/<feature-name>/
    index.ts           # Public exports
    types.ts           # TypeScript interfaces
    service.ts         # Business logic
    controller.ts      # API handlers
    repository.ts      # Data access
    validators.ts      # Input validation
```

For WebSocket features:
```
src/
  websocket/
    handlers/<feature-name>.ts
    events/<feature-name>.ts
```

## 3. Define Types First
Create TypeScript interfaces/types before implementation:
- Request/response types
- Entity types
- Event payload types

## 4. Write Tests First (TDD)
Create test files before implementation:
```
tests/
  features/<feature-name>/
    service.test.ts
    controller.test.ts
    integration.test.ts
```

Test cases to include:
- Happy path scenarios
- Error handling
- Edge cases
- Input validation

## 5. Implement Feature
- Follow existing code patterns
- Use dependency injection
- Add logging at key points
- Handle errors gracefully

## 6. Update Documentation
- Add API documentation
- Update README if needed
- Add JSDoc comments to public functions

## 7. Run Quality Checks
- Run all tests
- Check for TypeScript errors
- Run linter
- Verify no security issues

## 8. Commit Changes
Create a commit with message format:
```
feat(<scope>): <description>

- Added <component>
- Implemented <functionality>
- Tests included
```

## Notes
- Keep the feature focused and minimal
- Don't add unnecessary dependencies
- Follow the chat-guidelines and api-design skills
- Ask for clarification if requirements are unclear
