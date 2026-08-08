-- Arogya Spam Call Reporting Platform - Seed Data Script
SET search_path TO app;

-- Clear existing data
TRUNCATE TABLE app.spam_reports CASCADE;
TRUNCATE TABLE app.user_profiles CASCADE;
TRUNCATE TABLE app.users CASCADE;

-- Fixed UUIDs for seeding deterministic user records
-- Password for all seed users is: password123 (bcrypt hash: $2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW)

INSERT INTO app.users (id, email, password_hash, role) VALUES
('11111111-1111-1111-1111-111111111111', 'reporter@arogya.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW', 'reporter'),
('22222222-2222-2222-2222-222222222222', 'analyst@arogya.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW', 'analyst'),
('33333333-3333-3333-3333-333333333333', 'moderator@arogya.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW', 'moderator'),
('44444444-4444-4444-4444-444444444444', 'admin@arogya.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW', 'admin'),
('55555555-5555-5555-5555-555555555555', 'reporter2@arogya.com', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeg6Lruj3vjPGga31lW', 'reporter');

INSERT INTO app.user_profiles (user_id, full_name, phone, avatar_url, bio) VALUES
('11111111-1111-1111-1111-111111111111', 'Alice Reporter', '+15551234567', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', 'Active citizen reporting spam calls.'),
('22222222-2222-2222-2222-222222222222', 'Bob Analyst', '+15559876543', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob', 'Data analyst tracking scam trends.'),
('33333333-3333-3333-3333-333333333333', 'Charlie Moderator', '+15554567890', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie', 'Community moderator reclassifying reports.'),
('44444444-4444-4444-4444-444444444444', 'Diana Admin', '+15557890123', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana', 'System administrator.'),
('55555555-5555-5555-5555-555555555555', 'Evan Reporter', '+15552345678', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Evan', 'Secondary reporter.');

-- Seed initial batch of spam reports across multiple phone numbers and categories
-- Note: Trigger app.trg_spam_report_change will automatically calculate number_stats and category_stats!

INSERT INTO app.spam_reports (reporter_id, phone_number, category, notes, created_at) VALUES
('11111111-1111-1111-1111-111111111111', '+18005550199', 'scam', 'Pretended to be IRS demanding immediate wire payment.', NOW() - INTERVAL '2 days'),
('55555555-5555-5555-5555-555555555555', '+18005550199', 'scam', 'Automated recording about tax arrest warrant.', NOW() - INTERVAL '1 day'),
('22222222-2222-2222-2222-222222222222', '+18005550199', 'phishing', 'Asked for SSN and birth date to update banking record.', NOW() - INTERVAL '4 hours'),

('11111111-1111-1111-1111-111111111111', '+18885550142', 'robocall', 'Recorded voice offering extended car warranty.', NOW() - INTERVAL '3 days'),
('55555555-5555-5555-5555-555555555555', '+18885550142', 'robocall', 'Repeated vehicle warranty spam call.', NOW() - INTERVAL '2 days'),

('11111111-1111-1111-1111-111111111111', '+18005550177', 'debt_collection', 'Aggressive collector calling for unknown person.', NOW() - INTERVAL '5 days'),
('55555555-5555-5555-5555-555555555555', '+18005550177', 'debt_collection', 'Automated message regarding overdue credit card balance.', NOW() - INTERVAL '1 day'),

('22222222-2222-2222-2222-222222222222', '+18005550123', 'telemarketing', 'Solar panel installation sales call.', NOW() - INTERVAL '6 hours'),
('11111111-1111-1111-1111-111111111111', '+18005550188', 'phishing', 'Spoofed Amazon customer care verification code request.', NOW() - INTERVAL '1 hour');

-- Output summary
SELECT 'Database successfully seeded!' as status;
SELECT count(*) as user_count FROM app.users;
SELECT count(*) as report_count FROM app.spam_reports;
SELECT phone_number, total_reports, distinct_reporters, spam_confidence FROM app.number_stats ORDER BY total_reports DESC;
SELECT category, total_reports, distinct_numbers FROM app.category_stats ORDER BY total_reports DESC;
