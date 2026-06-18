export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  category: string;
  stock: number;
};

export type CartItem = {
  product_id: string;
  quantity: number;
  price_at_addition: number;
};
