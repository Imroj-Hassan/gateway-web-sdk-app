let products = [
  {
    id: 1,
    name: "Laptop Pro 15",
    description:
      "High-performance laptop with 16GB RAM and 512GB SSD. Perfect for developers and content creators.",
    price: 1299.99,
    stock: 15,
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=300&fit=crop",
  },
  {
    id: 2,
    name: "Wireless Mouse",
    description:
      "Ergonomic wireless mouse with precision tracking and long battery life.",
    price: 29.99,
    stock: 50,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=300&fit=crop",
  },
  {
    id: 3,
    name: "Mechanical Keyboard",
    description:
      "RGB mechanical keyboard with customizable keys and tactile feedback.",
    price: 89.99,
    stock: 30,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&h=300&fit=crop",
  },
  {
    id: 4,
    name: "4K Monitor",
    description:
      "27-inch 4K UHD monitor with HDR support and ultra-thin bezels.",
    price: 399.99,
    stock: 20,
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&h=300&fit=crop",
  },
  {
    id: 5,
    name: "USB-C Hub",
    description: "Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader.",
    price: 49.99,
    stock: 100,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=500&h=300&fit=crop",
  },
];

let nextId = 6;

export const productStore = {
  getAll(page = 1, limit = 10) {
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedProducts = products.slice(start, end);

    return {
      products: paginatedProducts,
      total: products.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(products.length / limit),
    };
  },

  getById(id) {
    return products.find((p) => p.id === parseInt(id));
  },

  create(productData) {
    const newProduct = {
      id: nextId++,
      ...productData,
      price: parseFloat(productData.price),
      stock: parseInt(productData.stock),
    };
    products.push(newProduct);
    return newProduct;
  },

  update(id, productData) {
    const index = products.findIndex((p) => p.id === parseInt(id));
    if (index === -1) return null;

    products[index] = {
      ...products[index],
      ...productData,
      id: parseInt(id),
      price: parseFloat(productData.price),
      stock: parseInt(productData.stock),
    };
    return products[index];
  },

  delete(id) {
    const index = products.findIndex((p) => p.id === parseInt(id));
    if (index === -1) return false;

    products.splice(index, 1);
    return true;
  },
};
