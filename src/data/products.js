const products = [
  // Samsung Galaxy
  { id: 101, name: 'Samsung Galaxy A06', brand: 'Samsung', series: 'Galaxy A Series', model: 'A06', price: null, stock: 10, storage: '64GB', condition: 'New', image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600' },
  { id: 102, name: 'Samsung Galaxy A16', brand: 'Samsung', series: 'Galaxy A Series', model: 'A16', price: null, stock: 10, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600' },
  { id: 103, name: 'Samsung Galaxy A26', brand: 'Samsung', series: 'Galaxy A Series', model: 'A26', price: null, stock: 8, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 104, name: 'Samsung Galaxy A36', brand: 'Samsung', series: 'Galaxy A Series', model: 'A36', price: null, stock: 8, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 105, name: 'Samsung Galaxy A56', brand: 'Samsung', series: 'Galaxy A Series', model: 'A56', price: null, stock: 6, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 106, name: 'Samsung Galaxy S24', brand: 'Samsung', series: 'Galaxy S Series', model: 'S24', price: null, stock: 5, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 107, name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', series: 'Galaxy S Series', model: 'S24 Ultra', price: null, stock: 4, storage: '512GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 108, name: 'Samsung Galaxy S23 FE', brand: 'Samsung', series: 'Galaxy FE Series', model: 'S23 FE', price: null, stock: 6, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600' },
  { id: 109, name: 'Samsung Galaxy Z Flip', brand: 'Samsung', series: 'Galaxy Z Series', model: 'Z Flip', price: null, stock: 4, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600' },
  { id: 110, name: 'Samsung Galaxy Z Fold', brand: 'Samsung', series: 'Galaxy Z Series', model: 'Z Fold', price: null, stock: 3, storage: '512GB', condition: 'New', image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600' },

  // Apple iPhone
  { id: 201, name: 'iPhone SE', brand: 'Apple', series: 'iPhone SE', model: 'SE', price: null, stock: 5, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600' },
  { id: 202, name: 'iPhone 13', brand: 'Apple', series: 'iPhone 13 Series', model: '13', price: null, stock: 8, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 203, name: 'iPhone 14', brand: 'Apple', series: 'iPhone 14 Series', model: '14', price: null, stock: 8, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 204, name: 'iPhone 14 Plus', brand: 'Apple', series: 'iPhone 14 Series', model: '14 Plus', price: null, stock: 6, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 205, name: 'iPhone 15', brand: 'Apple', series: 'iPhone 15 Series', model: '15', price: null, stock: 7, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 206, name: 'iPhone 15 Plus', brand: 'Apple', series: 'iPhone 15 Series', model: '15 Plus', price: null, stock: 5, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 207, name: 'iPhone 15 Pro', brand: 'Apple', series: 'iPhone Pro Series', model: '15 Pro', price: null, stock: 5, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },
  { id: 208, name: 'iPhone 15 Pro Max', brand: 'Apple', series: 'iPhone Pro Series', model: '15 Pro Max', price: null, stock: 4, storage: '512GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600' },

  // Tecno
  { id: 301, name: 'Tecno Spark 20', brand: 'Tecno', series: 'Spark Series', model: 'Spark 20', price: null, stock: 12, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 302, name: 'Tecno Spark 20 Pro', brand: 'Tecno', series: 'Spark Series', model: 'Spark 20 Pro', price: null, stock: 10, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 303, name: 'Tecno Camon 20', brand: 'Tecno', series: 'Camon Series', model: 'Camon 20', price: null, stock: 10, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 304, name: 'Tecno Camon 30', brand: 'Tecno', series: 'Camon Series', model: 'Camon 30', price: null, stock: 8, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 305, name: 'Tecno Pova 5', brand: 'Tecno', series: 'Pova Series', model: 'Pova 5', price: null, stock: 9, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 306, name: 'Tecno Pova 6', brand: 'Tecno', series: 'Pova Series', model: 'Pova 6', price: null, stock: 8, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600' },
  { id: 307, name: 'Tecno Pop 8', brand: 'Tecno', series: 'Pop Series', model: 'Pop 8', price: null, stock: 15, storage: '64GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },

  // Infinix
  { id: 401, name: 'Infinix Smart 8', brand: 'Infinix', series: 'Smart Series', model: 'Smart 8', price: null, stock: 15, storage: '64GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 402, name: 'Infinix Smart 9', brand: 'Infinix', series: 'Smart Series', model: 'Smart 9', price: null, stock: 12, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 403, name: 'Infinix Hot 40', brand: 'Infinix', series: 'Hot Series', model: 'Hot 40', price: null, stock: 12, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 404, name: 'Infinix Hot 40i', brand: 'Infinix', series: 'Hot Series', model: 'Hot 40i', price: null, stock: 12, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 405, name: 'Infinix Hot 50', brand: 'Infinix', series: 'Hot Series', model: 'Hot 50', price: null, stock: 10, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 406, name: 'Infinix Note 40', brand: 'Infinix', series: 'Note Series', model: 'Note 40', price: null, stock: 9, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 407, name: 'Infinix Note 40 Pro', brand: 'Infinix', series: 'Note Series', model: 'Note 40 Pro', price: null, stock: 8, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 408, name: 'Infinix GT 20 Pro', brand: 'Infinix', series: 'GT Series', model: 'GT 20 Pro', price: null, stock: 6, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 409, name: 'Infinix Zero 30', brand: 'Infinix', series: 'Zero Series', model: 'Zero 30', price: null, stock: 6, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },
  { id: 410, name: 'Infinix Zero 40', brand: 'Infinix', series: 'Zero Series', model: 'Zero 40', price: null, stock: 5, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600' },

  // Xiaomi
  { id: 501, name: 'Xiaomi Redmi 13', brand: 'Xiaomi', series: 'Redmi Series', model: 'Redmi 13', price: null, stock: 12, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 502, name: 'Xiaomi Redmi 13C', brand: 'Xiaomi', series: 'Redmi Series', model: 'Redmi 13C', price: null, stock: 15, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 503, name: 'Xiaomi Redmi Note 13', brand: 'Xiaomi', series: 'Redmi Note Series', model: 'Redmi Note 13', price: null, stock: 10, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 504, name: 'Xiaomi Redmi Note 13 Pro', brand: 'Xiaomi', series: 'Redmi Note Series', model: 'Redmi Note 13 Pro', price: null, stock: 8, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 505, name: 'Xiaomi Redmi Note 14', brand: 'Xiaomi', series: 'Redmi Note Series', model: 'Redmi Note 14', price: null, stock: 9, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 506, name: 'Xiaomi POCO C65', brand: 'Xiaomi', series: 'POCO C Series', model: 'POCO C65', price: null, stock: 10, storage: '128GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 507, name: 'Xiaomi POCO X6', brand: 'Xiaomi', series: 'POCO X Series', model: 'POCO X6', price: null, stock: 7, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' },
  { id: 508, name: 'Xiaomi POCO F6', brand: 'Xiaomi', series: 'POCO F Series', model: 'POCO F6', price: null, stock: 6, storage: '256GB', condition: 'New', image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600' }
];

export default products;
