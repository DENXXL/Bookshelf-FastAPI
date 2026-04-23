from sqlalchemy import select, delete, update
from sqlalchemy.ext.asyncio import AsyncSession

from models.books import BooksModel
from schemas.books import SBookAdd

class BookRepository:
    @classmethod
    async def add_one(cls, data: SBookAdd, session: AsyncSession) -> BooksModel:
        book_dict = data.model_dump()
        book = BooksModel(**book_dict)
        session.add(book)
        await session.commit()
        await session.refresh(book)
        return book

    @classmethod
    async def find_all(cls, session: AsyncSession):
        query = select(BooksModel)
        result = await session.execute(query)
        books_models = result.scalars().all()
        return books_models

    @classmethod
    async def find_one(cls, one_id: int, session: AsyncSession):
        query = select(BooksModel).where(BooksModel.id == one_id)
        result = await session.execute(query)
        book_model = result.scalars().first()
        return book_model
        #добавить 404

    @classmethod
    async def update_one(cls, one_id: int, data: SBookAdd, session: AsyncSession) -> BooksModel:
        update_data = data.model_dump()
        stmt = (update(BooksModel).where(BooksModel.id == one_id).values(**update_data).returning(BooksModel))
        result = await session.execute(stmt)
        await session.commit()
        return result.scalars().one()
        #добавить 404
        

    @classmethod
    async def delete_one(cls, one_id: int, session: AsyncSession):
        stmt = delete(BooksModel).where(BooksModel.id == one_id)
        await session.execute(stmt)
        await session.commit()
        #добавить 404