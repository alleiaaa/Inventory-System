import { useState, useEffect } from 'react';
import { supabase } from "./supabaseClient";
import { Form, Button, Table, Alert, Container, Row, Col } from 'react-bootstrap';

export default function Sales() {
    const [formData, setFormData] = useState({ product_id: "", quantity: "" });
    const [salesList, setSalesList] = useState([]);
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        // Fetch products so we can show them in the dropdown
        const { data: prodData } = await supabase.from("products_tb").select("*");
        if (prodData) setProducts(prodData || []);

        fetchSales();
    };

    const fetchSales = async () => {
        const { data, error } = await supabase.from("sales").select("*");
        if (!error) setSalesList(data || []);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // MAGIC ID HUNTER: Safely extracts the UUID to prevent Supabase crashes
    const getSafeId = (row) => {
        if (row.id) return row.id;
        if (row.product_id) return row.product_id;
        for (let key in row) {
            if (typeof row[key] === 'string' && row[key].length === 36 && row[key].includes('-')) {
                return row[key];
            }
        }
        return ""; 
    };

    // Helper to turn the product ID into the actual readable Product Name for the table
    const getProductName = (id) => {
        const product = products.find(p => p.id == id || p.product_id == id);
        return product ? product.product_name : 'Unknown Product';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (!formData.product_id) {
            setMessage("Please select a product.");
            setLoading(false);
            return;
        }

        const submitData = {
            product_id: formData.product_id,
            quantity: parseInt(formData.quantity, 10)
            // Note: We don't send date_sold because your database schema automatically sets it to CURRENT_TIMESTAMP!
        };

        const { error } = await supabase.from("sales").insert([submitData]);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Sale recorded successfully!");
            setFormData({ product_id: "", quantity: "" });
            fetchSales(); // Refresh the table
        }
        setLoading(false);
    };

    return (
        <Container className="mt-4 mb-5">
            <h2 className="mb-4">Manage Sales</h2>

            <Form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-light">
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Product Sold</Form.Label>
                            <Form.Select name="product_id" value={formData.product_id} onChange={handleChange} required>
                                <option value="">Select Product...</option>
                                {products.map((prod, index) => (
                                    <option key={index} value={getSafeId(prod)}>{prod.product_name}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Quantity Sold</Form.Label>
                            <Form.Control type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="1" required />
                        </Form.Group>
                    </Col>
                </Row>
                <Button variant="success" type="submit" disabled={loading}>
                    {loading ? "Recording..." : "Record Sale"}
                </Button>
            </Form>

            {message && <Alert variant={message.includes("success") ? "success" : "danger"}>{message}</Alert>}

            <h4 className="mt-5 mb-3">Sales Record</h4>
            <Table striped bordered hover responsive>
                <thead className="table-dark">
                    <tr>
                        <th>Sales ID</th>
                        <th>Product Name</th>
                        <th>Quantity Sold</th>
                        <th>Date Sold</th>
                    </tr>
                </thead>
                <tbody>
                    {salesList.map((sale, index) => (
                        <tr key={index}>
                            <td>{sale.sales_id || sale.id || index}</td>
                            <td className="fw-bold">{getProductName(sale.product_id)}</td>
                            <td>{sale.quantity}</td>
                            <td>{new Date(sale.date_sold || sale.created_at).toLocaleString()}</td>
                        </tr>
                    ))}
                    {salesList.length === 0 && (
                        <tr><td colSpan="4" className="text-center">No sales recorded yet.</td></tr>
                    )}
                </tbody>
            </Table>
        </Container>
    );
}