import { useState, useEffect } from 'react';
import { supabase } from "./supabaseClient";
import { Form, Button, Table, Alert, Container, Row, Col, Modal } from 'react-bootstrap';

export default function Suppliers() {
    const [formData, setFormData] = useState({ supplier_nname: "", address: "", email: "", contact_number: "" });
    const [suppliersList, setSuppliersList] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Edit modal state
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState({ supplier_nname: "", address: "", email: "", contact_number: "" });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        const { data, error } = await supabase.from("suppliers").select("*");
        if (!error) setSuppliersList(data || []);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const { error } = await supabase.from("suppliers").insert([formData]);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Supplier added successfully!");
            setFormData({ supplier_nname: "", address: "", email: "", contact_number: "" });
            fetchSuppliers();
        }
        setLoading(false);
    };

    const handleEditStart = (sup) => {
        setEditingId(sup.supplier_id);
        setEditData({
            supplier_nname: sup.supplier_nname,
            address: sup.address || "",
            email: sup.email || "",
            contact_number: sup.contact_number || "",
        });
        setShowModal(true);
    };

    const handleEditChange = (e) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    const handleUpdate = async () => {
        setLoading(true);
        setMessage("");

        const { error } = await supabase
            .from("suppliers")
            .update(editData)
            .eq("supplier_id", editingId);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Supplier updated successfully!");
            setShowModal(false);
            fetchSuppliers();
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this supplier?")) return;
        setMessage("");

        const { error } = await supabase
            .from("suppliers")
            .delete()
            .eq("supplier_id", id);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Supplier deleted.");
            fetchSuppliers();
        }
    };

    return (
        <Container className="mt-4 mb-5">
            <h2 className="mb-4">Manage Suppliers</h2>

            <Form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-light">
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Supplier Name</Form.Label>
                            <Form.Control type="text" name="supplier_nname" value={formData.supplier_nname} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Contact Number</Form.Label>
                            <Form.Control type="text" name="contact_number" value={formData.contact_number} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Address</Form.Label>
                            <Form.Control type="text" name="address" value={formData.address} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                </Row>
                <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Supplier"}
                </Button>
            </Form>

            {message && (
                <Alert variant={message.toLowerCase().includes("deleted") ? "warning" : message.includes("success") ? "success" : "danger"}>
                    {message}
                </Alert>
            )}

            <h4 className="mt-4 mb-3">Suppliers List</h4>
            <Table striped bordered hover responsive>
                <thead className="table-dark">
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Contact</th>
                        <th>Address</th>
                        <th style={{ width: "160px" }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {suppliersList.map((sup) => (
                        <tr key={sup.supplier_id}>
                            <td className="fw-bold">{sup.supplier_nname}</td>
                            <td>{sup.email}</td>
                            <td>{sup.contact_number}</td>
                            <td>{sup.address}</td>
                            <td>
                                <div className="d-flex gap-2">
                                    <Button size="sm" variant="warning" onClick={() => handleEditStart(sup)}>
                                        Edit
                                    </Button>
                                    <Button size="sm" variant="danger" onClick={() => handleDelete(sup.supplier_id)}>
                                        Delete
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {suppliersList.length === 0 && (
                        <tr><td colSpan="5" className="text-center">No suppliers found.</td></tr>
                    )}
                </tbody>
            </Table>

            {/* Edit Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Edit Supplier</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Supplier Name</Form.Label>
                            <Form.Control type="text" name="supplier_nname" value={editData.supplier_nname} onChange={handleEditChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" value={editData.email} onChange={handleEditChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Contact Number</Form.Label>
                            <Form.Control type="text" name="contact_number" value={editData.contact_number} onChange={handleEditChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Address</Form.Label>
                            <Form.Control type="text" name="address" value={editData.address} onChange={handleEditChange} required />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleUpdate} disabled={loading}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}
