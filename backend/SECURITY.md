# Security Best Practices

## Overview

This document outlines the security measures implemented in the Event Social App backend and best practices for maintaining security.

## Authentication & Authorization

### JWT Tokens
- **Access tokens** expire in 24 hours by default
- **Refresh tokens** expire in 30 days
- Tokens are signed with strong secrets (64+ characters)
- Tokens include user ID and are validated on every protected request
- Refresh tokens are stored in database and can be revoked

**Best Practices:**
- Rotate JWT secrets periodically (every 6-12 months)
- Never log JWT tokens
- Store refresh tokens securely
- Implement token blacklisting for immediate revocation if needed

### Password Security
- Passwords hashed with bcrypt (12 rounds default)
- Minimum password requirements enforced:
  - 8+ characters
  - Uppercase and lowercase letters
  - At least one number
- Passwords never stored in plain text
- Passwords never returned in API responses
- Password reset with time-limited tokens (implement if needed)

**Best Practices:**
- Consider implementing password history (prevent reuse)
- Implement account lockout after failed login attempts
- Add CAPTCHA for registration/login if bot activity detected
- Consider 2FA for enhanced security

## Input Validation

### Validation Layers
1. **Client-side**: Basic validation in frontend
2. **Middleware**: express-validator for all inputs
3. **Database**: Constraints and type checking

**Implemented Validations:**
- Email format validation
- Username alphanumeric validation
- Coordinate range validation (-90 to 90, -180 to 180)
- UUID format validation
- Message length limits (1-1000 characters)
- Age verification (18+)

**Best Practices:**
- Never trust client input
- Sanitize all user-generated content
- Validate data types and ranges
- Use parameterized queries (already implemented)

## SQL Injection Prevention

### Measures Implemented
- All queries use parameterized statements
- No string concatenation for SQL queries
- ORM-like query builder patterns
- Database user has minimal permissions

**Example (Safe):**
```javascript
await query('SELECT * FROM users WHERE id = $1', [userId]);
```

**Never do this (Unsafe):**
```javascript
await query(`SELECT * FROM users WHERE id = '${userId}'`);
```

## XSS Prevention

### Measures Implemented
- Helmet.js for security headers
- Content Security Policy (CSP) headers
- Input sanitization
- HTML escaping in responses
- JSON responses (not HTML)

**Best Practices:**
- Never render user input as HTML without sanitization
- Use Content-Type: application/json headers
- Escape special characters in user-generated content
- Implement CSP headers for frontend

## Rate Limiting

### Current Limits
- **Authentication endpoints**: 5 requests per 15 minutes
- **Message sending**: 10 messages per minute
- **Location updates**: 1 update per 10 seconds
- **Event searches**: 30 searches per minute
- **General API**: Configured in environment

**Best Practices:**
- Monitor for abuse patterns
- Implement per-user rate limiting
- Add stricter limits for expensive operations
- Use Redis for distributed rate limiting
- Consider IP-based and user-based limits

## Privacy & Data Protection

### Location Privacy
- **Location fuzzing**: Adds 75m random offset to actual location
- **Opt-in sharing**: Users can disable location sharing
- **Fuzzed locations** stored separately from actual locations
- Real locations never exposed via API

### User Privacy Controls
- **Blocking system**: Users can block others
- **Message preferences**: Control who can message you
- **Age display**: Optional age visibility
- **Profile visibility**: Control what others see

### Data Minimization
- Only collect necessary data
- Auto-expire messages after 24 hours
- Clean old data automatically
- No tracking beyond necessary functionality

**Best Practices:**
- Implement GDPR right to be forgotten
- Provide data export functionality
- Clear data retention policies
- Anonymize or delete old data

## HTTPS/TLS

### Requirements
- **Production**: HTTPS required (enforced by reverse proxy)
- **Certificate**: Let's Encrypt or commercial certificate
- **TLS Version**: TLS 1.2 minimum, TLS 1.3 recommended
- **Cipher Suites**: Strong ciphers only

**Best Practices:**
- Redirect all HTTP to HTTPS
- Use HSTS headers
- Enable OCSP stapling
- Regular certificate renewal
- Test SSL configuration (SSLLabs)

## Database Security

### Access Control
- Dedicated database user with minimal permissions
- No superuser access for application
- Connection via authenticated connection string
- Network-level firewall rules

### Data Protection
- Sensitive data encrypted at rest (if using managed DB)
- Connection encrypted in transit
- Regular backups with encryption
- Backup access restricted

**Best Practices:**
- Use managed database services with built-in security
- Enable audit logging
- Regular security updates
- Principle of least privilege
- Use SSL/TLS for database connections

## Redis Security

### Measures
- Password authentication (if exposed)
- Network-level isolation
- No direct internet exposure
- Encrypted connection (if using managed service)

**Best Practices:**
- Rename dangerous commands
- Disable unnecessary commands
- Use separate Redis instances for different purposes
- Regular updates

## Environment Variables & Secrets

### Secret Management
- All secrets in environment variables
- Never commit secrets to Git
- `.gitignore` includes all secret files
- Different secrets for each environment

**Critical Secrets:**
- `JWT_SECRET` - 64+ character random string
- `JWT_REFRESH_SECRET` - 64+ character random string
- `DATABASE_URL` - includes password
- `REDIS_URL` - includes password (if used)
- `EVENTBRITE_API_TOKEN` - third-party API key

**Best Practices:**
- Use secret management service (AWS Secrets Manager, HashiCorp Vault)
- Rotate secrets regularly
- Use different secrets per environment
- Audit secret access
- Never log secrets

## API Security

### Headers
- `helmet` middleware for security headers
- CORS properly configured
- Content-Type validation
- Request size limits

### Error Handling
- Generic error messages in production
- Detailed errors only in development
- No stack traces exposed to clients
- All errors logged server-side

**Best Practices:**
- Don't expose internal implementation details
- Validate all request bodies
- Implement request signing (if needed)
- Use API versioning
- Monitor for unusual patterns

## WebSocket Security

### Measures
- JWT authentication required
- Same security as REST API
- Rate limiting on events
- Connection monitoring

**Best Practices:**
- Validate all incoming messages
- Implement message size limits
- Handle disconnections gracefully
- Monitor for abuse

## Logging & Monitoring

### What to Log
- Authentication attempts (success/failure)
- Authorization failures
- API errors
- Suspicious patterns
- Admin actions

### What NOT to Log
- Passwords
- JWT tokens
- Credit card numbers
- Full user profiles
- Unencrypted sensitive data

**Best Practices:**
- Centralized logging
- Log rotation
- Alert on suspicious patterns
- Regular log review
- Compliance with data retention laws

## Dependency Security

### Measures
- Regular dependency updates
- No known vulnerable dependencies
- Audit dependencies with `npm audit`
- Minimal dependency footprint

**Best Practices:**
```bash
# Regular security audits
npm audit

# Fix vulnerabilities
npm audit fix

# Check for outdated packages
npm outdated

# Update dependencies
npm update
```

## Incident Response

### Preparation
1. Maintain contact list for security incidents
2. Document response procedures
3. Regular security reviews
4. Backup and recovery procedures tested

### Response Plan
1. **Detect**: Monitoring and alerts
2. **Contain**: Isolate affected systems
3. **Eradicate**: Remove threat
4. **Recover**: Restore normal operations
5. **Learn**: Post-incident review

### Security Incident Contacts
- Technical Lead
- System Administrator
- Legal/Compliance (if applicable)
- Users (if data breach)

## Compliance

### GDPR (if applicable)
- [ ] Right to access data
- [ ] Right to be forgotten
- [ ] Data portability
- [ ] Privacy by design
- [ ] Data breach notification

### CCPA (if applicable)
- [ ] Data disclosure
- [ ] Opt-out of data sale
- [ ] Data deletion

### Age Verification
- ✅ 18+ age verification implemented
- ✅ Date of birth required at registration
- ✅ Age calculated and verified

## Security Checklist

### Before Production
- [ ] All secrets rotated from development
- [ ] HTTPS enabled and enforced
- [ ] Database credentials secured
- [ ] Rate limiting configured
- [ ] Error logging not exposing sensitive data
- [ ] Security headers configured
- [ ] Dependency audit clean
- [ ] Backup system tested
- [ ] Incident response plan documented

### Regular Maintenance
- [ ] Weekly: Review error logs
- [ ] Weekly: Check monitoring alerts
- [ ] Monthly: Security audit
- [ ] Monthly: Dependency updates
- [ ] Quarterly: Penetration testing
- [ ] Quarterly: Secret rotation
- [ ] Yearly: Security review and update

## Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Email security contact (set this up)
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will:
- Acknowledge within 24 hours
- Provide timeline for fix
- Credit reporter (if desired)
- Notify users if needed

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/security.html)

---

**Remember**: Security is an ongoing process, not a one-time task. Regular reviews and updates are essential.

Last updated: 2024-01-01
