from sqlalchemy import create_engine 
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from app.config import settings

url =settings.sqlalchemy_url

# SQLite refuses to share a connection between threads unless we say it is fine
conncet_args={"check_same_thread":False} if url.startswith("sqlite") else{}
# pool_pre_ping: Neon suspends idle databases, so test a connection before using it
engine = create_engine(
    url,
    connect_args=conncet_args,
    pool_pre_ping=True
)
sessionLocal=sessionmaker(bind=engine, expire_on_commit=False)
class Base(DeclarativeBase):
    pass