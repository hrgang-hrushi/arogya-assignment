-- Arogya Spam Call Reporting Platform - Schema Definition
-- Resettable DDL file for PostgreSQL local setup

DROP SCHEMA IF EXISTS app CASCADE;
CREATE SCHEMA app;
SET search_path TO app;

-- 1. Users Table (Lightweight Core Auth Data)
CREATE TABLE app.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('reporter', 'analyst', 'moderator', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. User Profiles Table (Heavier Metadata Connected via Foreign Key)
CREATE TABLE app.user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES app.users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Spam Reports Table (Individual raw call submissions)
CREATE TABLE app.spam_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
    phone_number VARCHAR(20) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('robocall', 'scam', 'telemarketing', 'phishing', 'debt_collection', 'other')),
    notes TEXT,
    is_invalid BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Number Stats Table (Real-time aggregate rollup per phone number)
CREATE TABLE app.number_stats (
    phone_number VARCHAR(20) PRIMARY KEY,
    total_reports INT NOT NULL DEFAULT 0,
    count_robocall INT NOT NULL DEFAULT 0,
    count_scam INT NOT NULL DEFAULT 0,
    count_telemarketing INT NOT NULL DEFAULT 0,
    count_phishing INT NOT NULL DEFAULT 0,
    count_debt_collection INT NOT NULL DEFAULT 0,
    count_other INT NOT NULL DEFAULT 0,
    distinct_reporters INT NOT NULL DEFAULT 0,
    first_seen TIMESTAMP WITH TIME ZONE,
    last_seen TIMESTAMP WITH TIME ZONE,
    spam_confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.00
);

-- 5. Category Stats Table (Real-time aggregate rollup per category)
CREATE TABLE app.category_stats (
    category VARCHAR(50) PRIMARY KEY CHECK (category IN ('robocall', 'scam', 'telemarketing', 'phishing', 'debt_collection', 'other')),
    total_reports INT NOT NULL DEFAULT 0,
    distinct_numbers INT NOT NULL DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Initialize all categories in category_stats
INSERT INTO app.category_stats (category, total_reports, distinct_numbers, last_updated) VALUES
('robocall', 0, 0, CURRENT_TIMESTAMP),
('scam', 0, 0, CURRENT_TIMESTAMP),
('telemarketing', 0, 0, CURRENT_TIMESTAMP),
('phishing', 0, 0, CURRENT_TIMESTAMP),
('debt_collection', 0, 0, CURRENT_TIMESTAMP),
('other', 0, 0, CURRENT_TIMESTAMP);

-- INDEXES for fast lookup (Spam platform performance requirements)
CREATE INDEX idx_users_email ON app.users(email);
CREATE INDEX idx_users_role ON app.users(role);
CREATE INDEX idx_user_profiles_user_id ON app.user_profiles(user_id);

CREATE INDEX idx_spam_reports_phone ON app.spam_reports(phone_number);
CREATE INDEX idx_spam_reports_category ON app.spam_reports(category);
CREATE INDEX idx_spam_reports_reporter ON app.spam_reports(reporter_id);
CREATE INDEX idx_spam_reports_invalid ON app.spam_reports(is_invalid);
CREATE INDEX idx_spam_reports_created ON app.spam_reports(created_at DESC);

-- TRIGGER FUNCTION FOR REAL-TIME STATS ROLLUP
CREATE OR REPLACE FUNCTION app.recalculate_number_stats(target_phone VARCHAR(20))
RETURNS VOID AS $$
DECLARE
    v_total INT;
    v_robocall INT;
    v_scam INT;
    v_telemarketing INT;
    v_phishing INT;
    v_debt INT;
    v_other INT;
    v_distinct_reporters INT;
    v_first_seen TIMESTAMP WITH TIME ZONE;
    v_last_seen TIMESTAMP WITH TIME ZONE;
    v_confidence NUMERIC(3,2);
BEGIN
    -- Aggregate valid (non-invalidated) reports for this number
    SELECT 
        COUNT(*),
        COUNT(*) FILTER (WHERE category = 'robocall'),
        COUNT(*) FILTER (WHERE category = 'scam'),
        COUNT(*) FILTER (WHERE category = 'telemarketing'),
        COUNT(*) FILTER (WHERE category = 'phishing'),
        COUNT(*) FILTER (WHERE category = 'debt_collection'),
        COUNT(*) FILTER (WHERE category = 'other'),
        COUNT(DISTINCT reporter_id),
        MIN(created_at),
        MAX(created_at)
    INTO 
        v_total, v_robocall, v_scam, v_telemarketing, v_phishing, v_debt, v_other,
        v_distinct_reporters, v_first_seen, v_last_seen
    FROM app.spam_reports
    WHERE phone_number = target_phone AND is_invalid = FALSE;

    IF v_total = 0 OR v_total IS NULL THEN
        -- Remove stats row if no valid reports remain
        DELETE FROM app.number_stats WHERE phone_number = target_phone;
    ELSE
        -- Spam confidence formula combining volume & distinct reporter ratio
        -- Formula: Min(1.0, (log10(total+1)/2.0) * (0.5 + 0.5 * (distinct/total)))
        v_confidence := LEAST(
            1.00,
            ROUND(
                (LOG(10, (v_total + 1)::numeric) / 2.0) * 
                (0.5 + 0.5 * (v_distinct_reporters::numeric / v_total::numeric)),
                2
            )
        );

        INSERT INTO app.number_stats (
            phone_number, total_reports, count_robocall, count_scam, 
            count_telemarketing, count_phishing, count_debt_collection, count_other,
            distinct_reporters, first_seen, last_seen, spam_confidence
        ) VALUES (
            target_phone, v_total, v_robocall, v_scam, 
            v_telemarketing, v_phishing, v_debt, v_other,
            v_distinct_reporters, v_first_seen, v_last_seen, v_confidence
        )
        ON CONFLICT (phone_number) DO UPDATE SET
            total_reports = EXCLUDED.total_reports,
            count_robocall = EXCLUDED.count_robocall,
            count_scam = EXCLUDED.count_scam,
            count_telemarketing = EXCLUDED.count_telemarketing,
            count_phishing = EXCLUDED.count_phishing,
            count_debt_collection = EXCLUDED.count_debt_collection,
            count_other = EXCLUDED.count_other,
            distinct_reporters = EXCLUDED.distinct_reporters,
            first_seen = EXCLUDED.first_seen,
            last_seen = EXCLUDED.last_seen,
            spam_confidence = EXCLUDED.spam_confidence;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.recalculate_category_stats(target_category VARCHAR(50))
RETURNS VOID AS $$
DECLARE
    v_total INT;
    v_distinct_numbers INT;
BEGIN
    SELECT 
        COUNT(*),
        COUNT(DISTINCT phone_number)
    INTO 
        v_total, v_distinct_numbers
    FROM app.spam_reports
    WHERE category = target_category AND is_invalid = FALSE;

    INSERT INTO app.category_stats (category, total_reports, distinct_numbers, last_updated)
    VALUES (target_category, COALESCE(v_total, 0), COALESCE(v_distinct_numbers, 0), CURRENT_TIMESTAMP)
    ON CONFLICT (category) DO UPDATE SET
        total_reports = EXCLUDED.total_reports,
        distinct_numbers = EXCLUDED.distinct_numbers,
        last_updated = CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION app.spam_report_trigger_func()
RETURNS TRIGGER AS $$
BEGIN
    -- Handle INSERT
    IF (TG_OP = 'INSERT') THEN
        PERFORM app.recalculate_number_stats(NEW.phone_number);
        PERFORM app.recalculate_category_stats(NEW.category);
        RETURN NEW;
    END IF;

    -- Handle UPDATE (e.g. Category Reclassification or Invalidation)
    IF (TG_OP = 'UPDATE') THEN
        -- Recalculate for OLD values if category, phone number, or invalid status changed
        IF (OLD.phone_number <> NEW.phone_number OR OLD.category <> NEW.category OR OLD.is_invalid <> NEW.is_invalid) THEN
            PERFORM app.recalculate_number_stats(OLD.phone_number);
            PERFORM app.recalculate_category_stats(OLD.category);
        END IF;

        -- Recalculate for NEW values
        PERFORM app.recalculate_number_stats(NEW.phone_number);
        PERFORM app.recalculate_category_stats(NEW.category);
        RETURN NEW;
    END IF;

    -- Handle DELETE
    IF (TG_OP = 'DELETE') THEN
        PERFORM app.recalculate_number_stats(OLD.phone_number);
        PERFORM app.recalculate_category_stats(OLD.category);
        RETURN OLD;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER BINDING
DROP TRIGGER IF EXISTS trg_spam_report_change ON app.spam_reports;
CREATE TRIGGER trg_spam_report_change
AFTER INSERT OR UPDATE OR DELETE ON app.spam_reports
FOR EACH ROW EXECUTE FUNCTION app.spam_report_trigger_func();
