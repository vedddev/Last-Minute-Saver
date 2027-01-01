from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from sqlalchemy.exc import DatabaseError

db = SQLAlchemy()
jwt = JWTManager()
cors = CORS()


def add_missing_column(table, column):
    """Add a column that db.create_all() can't add to an existing table."""

    def exists():
        columns = db.inspect(db.engine).get_columns(table)
        return any(c["name"] == column.name for c in columns)

    if exists():
        return

    column_type = column.type.compile(db.engine.dialect)

    try:
        with db.engine.begin() as connection:
            connection.execute(db.text(
                f"ALTER TABLE {table} ADD COLUMN {column.name} {column_type}"
            ))
    except DatabaseError:
        # Another worker may have added it first
        if not exists():
            raise
