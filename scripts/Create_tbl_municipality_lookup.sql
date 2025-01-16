-- Table: public.tbl_municipality_lookup

-- DROP TABLE IF EXISTS public.tbl_municipality_lookup;

CREATE TABLE IF NOT EXISTS public.tbl_municipality_lookup
(
    name character varying(50) COLLATE pg_catalog."default" NOT NULL,
    description character varying(250) COLLATE pg_catalog."default",
    CONSTRAINT tbl_municipality_lookup_pkey PRIMARY KEY (name)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.tbl_municipality_lookup
    OWNER to postgres;