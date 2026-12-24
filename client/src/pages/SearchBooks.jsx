import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Col,
  Container,
  Form,
  Row,
  Spinner,
} from "react-bootstrap";
import { useApolloClient, useMutation } from "@apollo/client";

import BookCard from "../components/BookCard";
import { SAVE_BOOK } from "../utils/mutations";
import { SEARCH_BOOKS } from "../utils/queries";
import { getSavedBookIds, saveBookIds } from "../utils/localStorage";
import Auth from "../utils/auth";

// Only the fields the saveBook mutation accepts (drops Apollo's __typename).
function toBookInput({ bookId, authors, title, description, image, link }) {
  return { bookId, authors, title, description, image, link };
}

// One-click searches so visitors can try the app right away.
const EXAMPLE_SEARCHES = [
  "Atomic Habits",
  "Clean Code",
  "Dune",
  "The Psychology of Money",
];

function SearchBooks() {
  const client = useApolloClient();
  const [searchedBooks, setSearchedBooks] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [savedBookIds, setSavedBookIds] = useState(getSavedBookIds);

  const [saveBook] = useMutation(SAVE_BOOK);

  // Keep saved book ids in localStorage so the "saved" state survives reloads.
  useEffect(() => {
    saveBookIds(savedBookIds);
  }, [savedBookIds]);

  // Runs a search, from the form or from an example chip.
  const runSearch = async (rawQuery) => {
    const query = rawQuery.trim();

    if (!query || searching) {
      return;
    }

    setSearching(true);
    setSearchError("");

    try {
      const { data } = await client.query({
        query: SEARCH_BOOKS,
        variables: { query },
        fetchPolicy: "network-only",
      });

      setSearchedBooks(data.searchBooks);
      setLastQuery(query);
      setSearchInput("");
    } catch (error) {
      console.error(error);
      setSearchError(
        error.graphQLErrors?.[0]?.message ||
          "Search failed. Please try again in a moment.",
      );
    } finally {
      setSearching(false);
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    runSearch(searchInput);
  };

  const handleSaveBook = async (book) => {
    if (!Auth.loggedIn()) {
      return;
    }

    try {
      await saveBook({ variables: { bookData: toBookInput(book) } });
      setSavedBookIds((ids) => [...ids, book.bookId]);
    } catch (error) {
      console.error(error);
      setSearchError(`Couldn't save "${book.title}". Please try again.`);
    }
  };

  const heading = searching
    ? "Searching…"
    : lastQuery
      ? `${searchedBooks.length} results for "${lastQuery}"`
      : "Search for a book to begin";

  return (
    <>
      <div className="hero text-light bg-dark py-5 mb-4">
        <Container>
          <h1 className="mb-2">Find your next book</h1>
          <p className="lead text-white-50 mb-4">
            Search millions of books from Google Books and save the ones you
            want to read.
          </p>
          <Form onSubmit={handleFormSubmit}>
            <Row className="g-2">
              <Col xs={12} md={8}>
                <Form.Control
                  name="searchInput"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  type="search"
                  size="lg"
                  placeholder="Title, author or topic"
                  aria-label="Search for a book"
                />
              </Col>
              <Col xs={12} md={4}>
                <Button
                  type="submit"
                  variant="success"
                  size="lg"
                  className="w-100"
                  disabled={searching}>
                  {searching ? (
                    <Spinner size="sm" animation="border" />
                  ) : (
                    "Search"
                  )}
                </Button>
              </Col>
            </Row>
          </Form>
          <div className="mt-3">
            <span className="text-white-50 me-2">Try:</span>
            {EXAMPLE_SEARCHES.map((example) => (
              <Button
                key={example}
                variant="outline-light"
                size="sm"
                className="rounded-pill me-2 mb-2"
                disabled={searching}
                onClick={() => runSearch(example)}>
                {example}
              </Button>
            ))}
          </div>
        </Container>
      </div>

      <Container className="pb-5">
        {searchError && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setSearchError("")}>
            {searchError}
          </Alert>
        )}

        <h2 className="h4 mb-4">{heading}</h2>

        {!Auth.loggedIn() && searchedBooks.length > 0 && (
          <p className="text-muted">
            Log in or sign up to save books to your list.
          </p>
        )}

        <Row xs={1} md={2} lg={3} className="g-4">
          {searchedBooks.map((book) => {
            const isSaved = savedBookIds.includes(book.bookId);

            return (
              <Col key={book.bookId}>
                <BookCard
                  book={book}
                  action={
                    Auth.loggedIn() && (
                      <Button
                        className="w-100"
                        variant={isSaved ? "outline-secondary" : "success"}
                        disabled={isSaved}
                        onClick={() => handleSaveBook(book)}>
                        {isSaved ? "Saved ✓" : "Save this book"}
                      </Button>
                    )
                  }
                />
              </Col>
            );
          })}
        </Row>
      </Container>
    </>
  );
}

export default SearchBooks;
