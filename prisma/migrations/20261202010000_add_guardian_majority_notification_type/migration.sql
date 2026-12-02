-- AlterEnum: adiciona tipo de notificação prévia de 30 dias antes da maioridade (B.3 cl. 7.2)
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'GUARDIAN_MAJORITY_NOTICE_30D';
