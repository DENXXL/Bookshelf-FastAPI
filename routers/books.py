from fastapi import APIRouter, status, HTTPException, Depends
from typing import Annotated

from schemas.books import SBook, SBookAdd
from database import SessionDep
from repository import BookRepository

router = APIRouter(prefix="/books", tags=["Книги"])

@router.post("", response_model=SBook, status_code=status.HTTP_201_CREATED)
async def create_book(book: SBookAdd, session: SessionDep):
    book_model = await BookRepository.add_one(book, session)
    return book_model

@router.get("", status_code=status.HTTP_200_OK)
async def get_all_books(session: SessionDep):
    books = await BookRepository.find_all(session)
    return books

@router.get("/{id}", response_model=SBook, status_code=status.HTTP_200_OK)
async def get_one_book(book_id: int, session: SessionDep):
    book = await BookRepository.find_one(book_id, session)
    return book

@router.put("/{id}", response_model=SBook, status_code=status.HTTP_200_OK)
async def update_book(book_id: int, book: SBookAdd, session: SessionDep):
    updated_book = await BookRepository.update_one(book_id, book, session)
    return updated_book

@router.delete("{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_book(book_id: int, session: SessionDep):
    await BookRepository.delete_one(book_id, session)