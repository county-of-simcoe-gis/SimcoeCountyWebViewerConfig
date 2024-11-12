-- Table: public.tbl_map_settings

-- DROP TABLE IF EXISTS public.tbl_map_settings;

CREATE TABLE IF NOT EXISTS public.tbl_map_settings
(
    id text COLLATE pg_catalog."default" NOT NULL DEFAULT uuid_generate_v4(),
    json text COLLATE pg_catalog."default",
    date_created date DEFAULT CURRENT_DATE,
    is_default boolean NOT NULL DEFAULT false,
    is_secured boolean NOT NULL DEFAULT false,
    allowed_roles text COLLATE pg_catalog."default",
    name character varying(250) COLLATE pg_catalog."default",
    version integer,
    published boolean NOT NULL DEFAULT false,
    editor_roles text COLLATE pg_catalog."default",
    author character varying(500) COLLATE pg_catalog."default",
    version_id text COLLATE pg_catalog."default" NOT NULL DEFAULT uuid_generate_v4(),
    CONSTRAINT tbl_map_settings_pk PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.tbl_map_settings
    OWNER to postgres;
-- Index: tbl_map_settings_trgm_idx_default

-- DROP INDEX IF EXISTS public.tbl_map_settings_trgm_idx_default;

CREATE INDEX IF NOT EXISTS tbl_map_settings_trgm_idx_default
    ON public.tbl_map_settings USING btree
    (is_default ASC NULLS LAST)
    TABLESPACE pg_default;