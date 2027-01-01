--
-- PostgreSQL database dump
--

\restrict u83W3oNAF4CvRWSF2T99m1fFMSMxPWLNp0zyYXQpjf25sEnlRARWjo7ydCKYxBq

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: clients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clients (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    phone character varying(20),
    company character varying(150),
    requirements text,
    status character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.clients OWNER TO postgres;

--
-- Name: clients_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.clients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.clients_id_seq OWNER TO postgres;

--
-- Name: clients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.clients_id_seq OWNED BY public.clients.id;


--
-- Name: followups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.followups (
    id integer NOT NULL,
    client_id integer NOT NULL,
    title character varying(150) NOT NULL,
    notes text,
    followup_date timestamp with time zone NOT NULL,
    is_completed boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.followups OWNER TO postgres;

--
-- Name: followups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.followups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.followups_id_seq OWNER TO postgres;

--
-- Name: followups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.followups_id_seq OWNED BY public.followups.id;


--
-- Name: proposals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposals (
    id integer NOT NULL,
    client_id integer NOT NULL,
    title character varying(150) NOT NULL,
    description text,
    amount numeric(12,2) NOT NULL,
    status character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.proposals OWNER TO postgres;

--
-- Name: proposals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proposals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposals_id_seq OWNER TO postgres;

--
-- Name: proposals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proposals_id_seq OWNED BY public.proposals.id;


--
-- Name: clients id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients ALTER COLUMN id SET DEFAULT nextval('public.clients_id_seq'::regclass);


--
-- Name: followups id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followups ALTER COLUMN id SET DEFAULT nextval('public.followups_id_seq'::regclass);


--
-- Name: proposals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals ALTER COLUMN id SET DEFAULT nextval('public.proposals_id_seq'::regclass);


--
-- Data for Name: clients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.clients (id, name, email, phone, company, requirements, status, created_at, updated_at) FROM stdin;
1	Rahul	rahul1@example.com	9876543210	ABC Technologies	E-commerce website development	New Lead	2026-12-31 21:49:28.687621+05:30	2026-12-31 22:12:48.411304+05:30
3	Arun Kumar	arun.kumar@example.com	9876543210	TechNova Solutions	Wants a business website with user authentication and an admin dashboard.	Won	2026-12-31 23:05:08.800325+05:30	2026-12-31 23:15:56.208997+05:30
\.


--
-- Data for Name: followups; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.followups (id, client_id, title, notes, followup_date, is_completed, created_at) FROM stdin;
1	1	project discussion		2027-01-05 12:00:00+05:30	f	2026-12-31 22:18:27.52092+05:30
5	3	Follow up on website proposal	Discuss the proposal and confirm requirements for user authentication and the admin dashboard.	2027-01-04 10:00:00+05:30	t	2026-12-31 23:06:31.304507+05:30
\.


--
-- Data for Name: proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposals (id, client_id, title, description, amount, status, created_at, updated_at) FROM stdin;
1	1	E-commerce Website Development	Complete e-commerce website with payment integration	50000.00	Accepted	2026-12-31 21:52:32.354988+05:30	2026-12-31 22:20:13.635284+05:30
3	3	Business Website with User Authentication and Admin Dashboard	Design and development of a business website with user authentication and an admin dashboard.	60000.00	Rejected	2026-12-31 23:06:29.709067+05:30	2026-12-31 23:16:52.296728+05:30
\.


--
-- Name: clients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.clients_id_seq', 3, true);


--
-- Name: followups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.followups_id_seq', 5, true);


--
-- Name: proposals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposals_id_seq', 3, true);


--
-- Name: clients clients_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_email_key UNIQUE (email);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: followups followups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followups
    ADD CONSTRAINT followups_pkey PRIMARY KEY (id);


--
-- Name: proposals proposals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_pkey PRIMARY KEY (id);


--
-- Name: ix_clients_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_id ON public.clients USING btree (id);


--
-- Name: ix_followups_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_followups_id ON public.followups USING btree (id);


--
-- Name: ix_proposals_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_id ON public.proposals USING btree (id);


--
-- Name: followups followups_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followups
    ADD CONSTRAINT followups_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.clients(id) ON DELETE CASCADE;


--
-- Name: proposals proposals_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.clients(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict u83W3oNAF4CvRWSF2T99m1fFMSMxPWLNp0zyYXQpjf25sEnlRARWjo7ydCKYxBq

