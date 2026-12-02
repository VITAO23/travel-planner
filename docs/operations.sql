-- Executar periodicamente com a conta administrativa do backend.
-- Não remove usuários, viagens ou despesas.
DELETE FROM "RateLimit" WHERE "resetAt" < CURRENT_TIMESTAMP - INTERVAL '1 day';
DELETE FROM "Session" WHERE "expiresAt" < CURRENT_TIMESTAMP;
DELETE FROM "PasswordReset" WHERE "expiresAt" < CURRENT_TIMESTAMP;
