import { Card } from "react-bootstrap";

// One book in a results grid. `action` is the button shown at the bottom.
function BookCard({ book, action }) {
  return (
    <Card className="h-100 book-card">
      {book.image ? (
        <Card.Img
          variant="top"
          src={book.image}
          alt={`The cover for ${book.title}`}
          className="book-cover"
        />
      ) : (
        // Same size as a cover, so every card in a row lines up.
        <div className="book-cover book-cover-placeholder" aria-hidden="true">
          <span>📖</span>
          No cover
        </div>
      )}
      <Card.Body className="d-flex flex-column">
        <Card.Title>
          {book.link ? (
            <a href={book.link} target="_blank" rel="noopener noreferrer">
              {book.title}
            </a>
          ) : (
            book.title
          )}
        </Card.Title>
        <p className="small">
          {book.authors?.length ? book.authors.join(", ") : "Unknown author"}
        </p>
        <Card.Text className="book-description">
          {book.description || "No description available."}
        </Card.Text>
        <div className="mt-auto">{action}</div>
      </Card.Body>
    </Card>
  );
}

export default BookCard;
