import { Card, Button } from 'react-bootstrap';

export default function ProductCard({ name, price, quantity, categoryName, supplierName, imageUrl, onEdit, onDelete }) {
    return (
        <Card className="h-100 shadow-sm" style={{ borderRadius: "12px", border: "1px solid #dde6f5" }}>
            {imageUrl ? (
                <Card.Img
                    variant="top"
                    src={imageUrl}
                    alt={name}
                    style={{ height: "180px", objectFit: "cover", borderRadius: "12px 12px 0 0" }}
                />
            ) : (
                <div style={{
                    height: "180px",
                    background: "#eef4ff",
                    borderRadius: "12px 12px 0 0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#94a3b8",
                    fontSize: "0.85rem"
                }}>
                    No image
                </div>
            )}
            <Card.Body>
                <Card.Title className="fw-bold" style={{ color: "#0b2f7a" }}>
                    {name}
                </Card.Title>
                <Card.Subtitle className="mb-3 fs-5" style={{ color: "#1F71FC" }}>
                    ₱{parseFloat(price).toFixed(2)}
                </Card.Subtitle>
                <Card.Text as="div" className="text-muted" style={{ fontSize: "0.9rem" }}>
                    <div><strong>Stock:</strong> {quantity} units</div>
                    <div><strong>Category:</strong> {categoryName}</div>
                    <div><strong>Supplier:</strong> {supplierName}</div>
                </Card.Text>
            </Card.Body>
            <Card.Footer className="bg-white d-flex gap-2 justify-content-end" style={{ borderTop: "1px solid #dde6f5" }}>
                <Button size="sm" variant="warning" onClick={onEdit}>Edit</Button>
                <Button size="sm" variant="danger" onClick={onDelete}>Delete</Button>
            </Card.Footer>
        </Card>
    );
}
