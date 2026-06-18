export type AIProvider = 'gemini' | 'openai' | 'openrouter' | 'ollama';

export type ProductPriority = 'Alta' | 'Media' | 'Baja';

export type ProductStatus = 'Por revisar' | 'Prioritario' | 'En espera' | 'Comprado' | 'Descartado';

export type Product = {
  id: string;
  user_id: string;
  local_id: number | null;
  title: string;
  url: string;
  brand: string;
  image_url: string;
  price: number;
  currency: string;
  category: string;
  priority: ProductPriority;
  status: ProductStatus;
  reminder_date: string | null;
  rating: number;
  summary_md: string;
  notes: string;
  source_store: string;
  comparison_group_id: string | null;
  quality: number;
  pros: string;
  contras: string;
  score: number;
  price_alert_enabled: boolean;
  price_alert_threshold: number;
  price_history: string;
  created_at: string;
  updated_at: string;
};

export type ProductInsert = Omit<Product, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export type ProductExtractionResult = {
  title: string;
  brand: string;
  price: number;
  currency: string;
  category: string;
  description: string;
  sourceStore: string;
  imageUrl: string;
  rating: number;
  summaryMd: string;
  quality: number;
  pros: string;
  contras: string;
  score: number;
};

export type UserSettings = {
  user_id: string;
  ai_provider: AIProvider;
  ai_model: string;
  ai_api_key: string;
  ai_ollama_url: string;
  theme: 'system' | 'light' | 'dark';
  accent_color: string;
  language: 'es' | 'en';
  created_at: string;
  updated_at: string;
};

export type CartItem = {
  product_id: string;
  quantity: number;
  price_at_addition: number;
};
