-- CREATE DATABASE fellowship_app;

-- -- Connect to DB, then run the rest:
-- -- \c fellowship_app

-- CREATE TABLE IF NOT EXISTS users (
--   id BIGSERIAL PRIMARY KEY,
--   name TEXT NOT NULL,
--   email TEXT NOT NULL UNIQUE,
--   password_hash TEXT NOT NULL,
--   role TEXT NOT NULL CHECK (role IN ('applicant','admin','fellow','alumni','jury')),
--   status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   deleted_at TIMESTAMPTZ
-- );

-- CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- CREATE TABLE IF NOT EXISTS application_forms (
--   id BIGSERIAL PRIMARY KEY,
--   title TEXT NOT NULL,
--   description TEXT,
--   is_active BOOLEAN NOT NULL DEFAULT true,
--   metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   deleted_at TIMESTAMPTZ
-- );

-- CREATE INDEX IF NOT EXISTS idx_application_forms_is_active ON application_forms(is_active);

-- CREATE TABLE IF NOT EXISTS questions (
--   id BIGSERIAL PRIMARY KEY,
--   form_id BIGINT NOT NULL,
--   prompt TEXT NOT NULL,
--   type TEXT NOT NULL DEFAULT 'text' CHECK (type IN ('text','number','boolean','single_select','multi_select')),
--   options JSONB,
--   is_knockout BOOLEAN NOT NULL DEFAULT false,
--   knockout_criteria JSONB,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   deleted_at TIMESTAMPTZ,
--   CONSTRAINT fk_questions_form FOREIGN KEY (form_id) REFERENCES application_forms(id) ON DELETE CASCADE
-- );

-- CREATE INDEX IF NOT EXISTS idx_questions_form_id ON questions(form_id);
-- CREATE INDEX IF NOT EXISTS idx_questions_is_knockout ON questions(is_knockout);

-- CREATE TABLE IF NOT EXISTS applications (
--   id BIGSERIAL PRIMARY KEY,
--   user_id BIGINT NOT NULL,
--   form_id BIGINT NOT NULL,
--   status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','selected','rejected')),
--   submitted_at TIMESTAMPTZ,
--   reviewed_at TIMESTAMPTZ,
--   rejected_reason TEXT,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   deleted_at TIMESTAMPTZ,
--   CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
--   CONSTRAINT fk_applications_form FOREIGN KEY (form_id) REFERENCES application_forms(id) ON DELETE CASCADE,
--   CONSTRAINT uk_applications_user_form UNIQUE (user_id, form_id)
-- );

-- CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
-- CREATE INDEX IF NOT EXISTS idx_applications_form_id ON applications(form_id);

-- CREATE TABLE IF NOT EXISTS application_responses (
--   id BIGSERIAL PRIMARY KEY,
--   application_id BIGINT NOT NULL,
--   question_id BIGINT NOT NULL,
--   answer JSONB NOT NULL DEFAULT '{}'::jsonb,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   deleted_at TIMESTAMPTZ,
--   CONSTRAINT fk_application_responses_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
--   CONSTRAINT fk_application_responses_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
--   CONSTRAINT uk_application_responses_application_question UNIQUE (application_id, question_id)
-- );

-- CREATE INDEX IF NOT EXISTS idx_application_responses_question_id ON application_responses(question_id);

-- CREATE TABLE IF NOT EXISTS application_steps (
--   id BIGSERIAL PRIMARY KEY,
--   application_id BIGINT NOT NULL,
--   step_name TEXT NOT NULL,
--   data JSONB NOT NULL,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   CONSTRAINT fk_steps_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
--   CONSTRAINT uk_steps_application_step UNIQUE (application_id, step_name)
-- );

-- CREATE INDEX IF NOT EXISTS idx_application_steps_application_id ON application_steps(application_id);

-- CREATE TABLE IF NOT EXISTS files (
--   id BIGSERIAL PRIMARY KEY,
--   application_id BIGINT NOT NULL,
--   filename TEXT NOT NULL,
--   file_path TEXT NOT NULL,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
--   CONSTRAINT fk_files_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
-- );

-- CREATE INDEX IF NOT EXISTS idx_files_application_id ON files(application_id);

-- CREATE OR REPLACE FUNCTION set_updated_at()
-- RETURNS TRIGGER AS $$
-- BEGIN
--   NEW.updated_at = now();
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
-- CREATE TRIGGER trg_users_updated_at
-- BEFORE UPDATE ON users
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DROP TRIGGER IF EXISTS trg_application_forms_updated_at ON application_forms;
-- CREATE TRIGGER trg_application_forms_updated_at
-- BEFORE UPDATE ON application_forms
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DROP TRIGGER IF EXISTS trg_questions_updated_at ON questions;
-- CREATE TRIGGER trg_questions_updated_at
-- BEFORE UPDATE ON questions
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DROP TRIGGER IF EXISTS trg_applications_updated_at ON applications;
-- CREATE TRIGGER trg_applications_updated_at
-- BEFORE UPDATE ON applications
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DROP TRIGGER IF EXISTS trg_application_responses_updated_at ON application_responses;
-- CREATE TRIGGER trg_application_responses_updated_at
-- BEFORE UPDATE ON application_responses
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- DROP TRIGGER IF EXISTS trg_application_steps_updated_at ON application_steps;
-- CREATE TRIGGER trg_application_steps_updated_at
-- BEFORE UPDATE ON application_steps
-- FOR EACH ROW EXECUTE FUNCTION set_updated_at();
