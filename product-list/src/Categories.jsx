import { useState, useEffect } from 'react';
import { supabase } from "./supabaseClient";
import { Form, Button, Table, Alert, Container, InputGroup } from 'react-bootstrap';

export default function Categories() {
    const [category, setCategory] = useState("");
    const [categoriesList, setCategoriesList] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState("");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        const { data, error } = await supabase.from("product_categories").select("*");
        if (!error) setCategoriesList(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const { error } = await supabase.from("product_categories").insert([{ category }]);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Category added successfully!");
            setCategory("");
            fetchCategories();
        }
        setLoading(false);
    };

    const handleEditStart = (cat) => {
        setEditingId(cat.id);
        setEditValue(cat.category);
    };

    const handleEditCancel = () => {
        setEditingId(null);
        setEditValue("");
    };

    const handleUpdate = async (id) => {
        setLoading(true);
        setMessage("");

        const { error } = await supabase
            .from("product_categories")
            .update({ category: editValue })
            .eq("id", id);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Category updated successfully!");
            setEditingId(null);
            setEditValue("");
            fetchCategories();
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this category?")) return;
        setMessage("");

        const { error } = await supabase
            .from("product_categories")
            .delete()
            .eq("id", id);

        if (error) {
            setMessage(error.message);
        } else {
            setMessage("Category deleted.");
            fetchCategories();
        }
    };

    return (
        <Container className="mt-4 mb-5">
            <h2 className="mb-4">Manage Categories</h2>

            <Form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-light">
                <Form.Group className="mb-3">
                    <Form.Label>Category Name</Form.Label>
                    <Form.Control
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Enter category name"
                        required
                    />
                </Form.Group>
                <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Category"}
                </Button>
            </Form>

            {message && (
                <Alert variant={message.toLowerCase().includes("deleted") ? "warning" : message.includes("success") ? "success" : "danger"}>
                    {message}
                </Alert>
            )}

            <h4 className="mt-4 mb-3">Categories List</h4>
            <Table striped bordered hover responsive>
                <thead className="table-dark">
                    <tr>
                        <th>Category Name</th>
                        <th style={{ width: "200px" }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {categoriesList.map((cat) => (
                        <tr key={cat.id}>
                            <td>
                                {editingId === cat.id ? (
                                    <Form.Control
                                        type="text"
                                        value={editValue}
                                        onChange={(e) => setEditValue(e.target.value)}
                                        size="sm"
                                    />
                                ) : (
                                    cat.category
                                )}
                            </td>
                            <td>
                                {editingId === cat.id ? (
                                    <div className="d-flex gap-2">
                                        <Button size="sm" variant="success" onClick={() => handleUpdate(cat.id)} disabled={loading}>
                                            Save
                                        </Button>
                                        <Button size="sm" variant="secondary" onClick={handleEditCancel}>
                                            Cancel
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="d-flex gap-2">
                                        <Button size="sm" variant="warning" onClick={() => handleEditStart(cat)}>
                                            Edit
                                        </Button>
                                        <Button size="sm" variant="danger" onClick={() => handleDelete(cat.id)}>
                                            Delete
                                        </Button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                    {categoriesList.length === 0 && (
                        <tr><td colSpan="2" className="text-center">No categories found.</td></tr>
                    )}
                </tbody>
            </Table>
        </Container>
    );
}
