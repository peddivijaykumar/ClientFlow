import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

# Resolve backend directory
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"

# Load .env locally if available.
# On Render, environment variables are provided by the platform.
if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=False)

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL environment variable is missing. "
        "Configure it in your deployment environment."
    )

# PostgreSQL connection configuration
engine = create_engine(
    DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args={"sslmode": "require"}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_connection():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        current_database(),
                        current_schema(),
                        current_user,
                        inet_server_addr()::text
                """)
            ).fetchone()

            print("PostgreSQL connected successfully!")
            print("Database:", result[0])
            print("Schema:", result[1])
            print("User:", result[2])
            print("Server:", result[3])

    except Exception as error:
        print("Database connection failed:", error)
        raise