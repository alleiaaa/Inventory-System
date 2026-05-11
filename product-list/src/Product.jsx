import { useState, useEffect } from 'react';
import { supabase } from "./supabaseClient";
import { Form, Button, Alert, Container, Row, Col, Modal } from 'react-bootstrap';
import ProductCard from './ProductCard';

const BUCKET = "product-images";
const EMPTY_FORM = { product_name: "", product_price: "", product_quantity: "", category_id: "", supplier_id: "" };

export default function Products() {
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [imageFile, setImageFile] = useState(null);
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Edit modal state
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [editingImageUrl, setEditingImageUrl] = useState("");
    const [editImageFile, setEditImageFile] = useState(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        const { data: supData } = await supabase.from("suppliers").select("*");
        if (supData) setSuppliers(supData);

        const { data: catData } = await supabase.from("product_categories").select("*");
        if (catData) setCategories(catData);

        fetchProducts();
    };

    const fetchProducts = async () => {
        const { data } = await supabase.from("products_tb").select("*");
        if (data) setProducts(data);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const getSafeId = (row) => {
        if (row.id) return row.id;
        if (row.supplier_id) return row.supplier_id;
        if (row.category_id) return row.category_id;
        for (let key in row) {
            if (typeof row[key] === 'string' && row[key].length === 36 && row[key].includes('-')) {
                return row[key];
            }
        }
        return "";
    };

    // Upload image to storage bucket, returns public URL
    const uploadImage = async (file, fileName) => {
        const { error } = await supabase.storage
            .from(BUCKET)
            .upload(fileName, file, { upsert: true });

        if (error) throw new Error(error.message);

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
        return data.publicUrl;
    };

    // Delete image from storage bucket
    const deleteImage = async (imageUrl) => {
        if (!imageUrl) return;
        // Extract file name from URL
        const fileName = imageUrl.split(`${BUCKET}/`)[1];
        if (fileName) {
            await supabase.storage.from(BUCKET).remove([fileName]);
        }
    };

    // ── CREATE ──
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (!formData.category_id || !formData.supplier_id) {
            setMessage("Please select both a Category and a Supplier.");
            setLoading(false);
            return;
        }

        try {
            let image_url = null;

            if (imageFile) {
                const fileName = `${Date.now()}_${imageFile.name}`;
                image_url = await uploadImage(imageFile, fileName);
            }

            const submitData = {
                ...formData,
                product_price: parseFloat(formData.product_price),
                product_quantity: parseInt(formData.product_quantity, 10),
                image_url,
            };

            const { error } = await supabase.from("products_tb").insert([submitData]);

            if (error) {
                setMessage(error.message);
            } else {
                setMessage("Product added successfully!");
                setFormData(EMPTY_FORM);
                setImageFile(null);
                fetchProducts();
            }
        } catch (err) {
            setMessage(err.message);
        }
        setLoading(false);
    };

    // ── EDIT START ──
    const handleEditStart = (prod) => {
        setEditingId(prod.product_id);
        setEditingImageUrl(prod.image_url || "");
        setEditImageFile(null);
        setEditData({
            product_name: prod.product_name,
            product_price: prod.product_price,
            product_quantity: prod.product_quantity,
            category_id: prod.category_id || "",
            supplier_id: prod.supplier_id || "",
        });
        setShowModal(true);
    };

    const handleEditChange = (e) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    // ── UPDATE ──
    const handleUpdate = async () => {
        setLoading(true);
        setMessage("");

        try {
            let image_url = editingImageUrl;

            if (editImageFile) {
                // Delete old image first
                await deleteImage(editingImageUrl);
                // Upload new image
                const fileName = `${Date.now()}_${editImageFile.name}`;
                image_url = await uploadImage(editImageFile, fileName);
            }

            const updateData = {
                ...editData,
                product_price: parseFloat(editData.product_price),
                product_quantity: parseInt(editData.product_quantity, 10),
                image_url,
            };

            const { error } = await supabase
                .from("products_tb")
                .update(updateData)
                .eq("product_id", editingId);

            if (error) {
                setMessage(error.message);
            } else {
                setMessage("Product updated successfully!");
                setShowModal(false);
                fetchProducts();
            }
        } catch (err) {
            setMessage(err.message);
        }
        setLoading(false);
    };

    // ── DELETE ──
    const handleDelete = async (prod) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        setMessage("");

        try {
            // Delete image from storage first
            await deleteImage(prod.image_url);

            const { error } = await supabase
                .from("products_tb")
                .delete()
                .eq("product_id", prod.product_id);

            if (error) {
                setMessage(error.message);
            } else {
                setMessage("Product deleted.");
                fetchProducts();
            }
        } catch (err) {
            setMessage(err.message);
        }
    };

    const getCategoryName = (id) => categories.find(c => getSafeId(c) === id)?.category || id;
    const getSupplierName = (id) => suppliers.find(s => getSafeId(s) === id)?.supplier_nname || id;

    return (
        <Container className="mt-4 mb-5">
            <h2 className="mb-4">Manage Products</h2>

            {/* Add Product Form */}
            <Form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-light">
                <Row>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>Product Name</Form.Label>
                            <Form.Control type="text" name="product_name" value={formData.product_name} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>Price</Form.Label>
                            <Form.Control type="number" step="0.01" name="product_price" value={formData.product_price} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>Quantity</Form.Label>
                            <Form.Control type="number" name="product_quantity" value={formData.product_quantity} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Select name="category_id" value={formData.category_id} onChange={handleChange} required>
                                <option value="">Select Category</option>
                                {categories.map((cat, i) => (
                                    <option key={i} value={getSafeId(cat)}>{cat.category}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Supplier</Form.Label>
                            <Form.Select name="supplier_id" value={formData.supplier_id} onChange={handleChange} required>
                                <option value="">Select Supplier</option>
                                {suppliers.map((sup, i) => (
                                    <option key={i} value={getSafeId(sup)}>{sup.supplier_nname}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col md={12}>
                        <Form.Group className="mb-3">
                            <Form.Label>Product Image</Form.Label>
                            <Form.Control
                                type="file"
                                accept="image/*"
                                onChange={(e) => setImageFile(e.target.files[0])}
                            />
                        </Form.Group>
                    </Col>
                </Row>
                <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Product"}
                </Button>
            </Form>

            {message && (
                <Alert variant={message.toLowerCase().includes("deleted") ? "warning" : message.includes("success") ? "success" : "danger"}>
                    {message}
                </Alert>
            )}

            <h4 className="mt-4 mb-3">Products Inventory</h4>
            <Row xs={1} md={2} lg={3} className="g-4">
                {products.map((prod) => (
                    <Col key={prod.product_id}>
                        <ProductCard
                            name={prod.product_name}
                            price={prod.product_price}
                            quantity={prod.product_quantity}
                            categoryName={getCategoryName(prod.category_id)}
                            supplierName={getSupplierName(prod.supplier_id)}
                            imageUrl={prod.image_url}
                            onEdit={() => handleEditStart(prod)}
                            onDelete={() => handleDelete(prod)}
                        />
                    </Col>
                ))}
            </Row>

            {products.length === 0 && (
                <Alert variant="secondary" className="text-center mt-3">No products found.</Alert>
            )}

            {/* Edit Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Edit Product</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Product Name</Form.Label>
                            <Form.Control type="text" name="product_name" value={editData.product_name} onChange={handleEditChange} required />
                        </Form.Group>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Price</Form.Label>
                                    <Form.Control type="number" step="0.01" name="product_price" value={editData.product_price} onChange={handleEditChange} required />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Quantity</Form.Label>
                                    <Form.Control type="number" name="product_quantity" value={editData.product_quantity} onChange={handleEditChange} required />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Select name="category_id" value={editData.category_id} onChange={handleEditChange} required>
                                <option value="">Select Category</option>
                                {categories.map((cat, i) => (
                                    <option key={i} value={getSafeId(cat)}>{cat.category}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Supplier</Form.Label>
                            <Form.Select name="supplier_id" value={editData.supplier_id} onChange={handleEditChange} required>
                                <option value="">Select Supplier</option>
                                {suppliers.map((sup, i) => (
                                    <option key={i} value={getSafeId(sup)}>{sup.supplier_nname}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Product Image</Form.Label>
                            {editingImageUrl && (
                                <div className="mb-2">
                                    <img
                                        src={editingImageUrl}
                                        alt="Current"
                                        style={{ width: "100%", maxHeight: "160px", objectFit: "cover", borderRadius: "8px" }}
                                    />
                                    <small className="text-muted">Current image — upload a new one to replace it</small>
                                </div>
                            )}
                            <Form.Control
                                type="file"
                                accept="image/*"
                                onChange={(e) => setEditImageFile(e.target.files[0])}
                            />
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
