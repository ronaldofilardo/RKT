-- Add single-set match formats (expand-only, safe on PostgreSQL 12+).
ALTER TYPE "MatchFormat" ADD VALUE IF NOT EXISTS 'SINGLE_SET';
ALTER TYPE "MatchFormat" ADD VALUE IF NOT EXISTS 'SINGLE_SET_NO_AD';
