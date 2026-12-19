-- ─────────────────────────────────────────────────────────────
-- SAMPLE PRODUCTS: run this AFTER schema.sql (optional).
-- Gives your new shop the same 14 demo products. Delete them
-- later from the admin page when you add real stock.
-- ─────────────────────────────────────────────────────────────

insert into public.categories (slug, name, emoji, sort) values
  ('phones', 'Phones & Tablets', '📱', 1),
  ('electronics', 'Electronics', '📺', 2),
  ('fashion', 'Fashion', '👗', 3),
  ('home', 'Home & Kitchen', '🍳', 4),
  ('groceries', 'Groceries', '🛒', 5),
  ('beauty', 'Health & Beauty', '💄', 6)
on conflict (slug) do nothing;

insert into public.products (slug, name, category, price, old_price, emoji, description, in_stock) values
  ('smartphone-6-5-inch-128gb', 'Smartphone 6.5" 128GB, Dual SIM', 'phones', 520000, 610000, '📱', 'Big 6.5-inch screen, 128GB storage, dual SIM for MTN and Airtel, 5000mAh battery that lasts a full day.', true),
  ('feature-phone-dual-sim', 'Feature Phone, Dual SIM with Torch', 'phones', 65000, null, '☎️', 'Simple, tough phone with a long-lasting battery, FM radio and a bright torch. Ideal for upcountry.', true),
  ('power-bank-20000mah', 'Power Bank 20,000mAh', 'phones', 85000, 110000, '🔋', 'Charge your phone up to 5 times. Two USB ports. Perfect for load-shedding days.', true),
  ('smart-tv-32-inch', '32" Smart TV with Free-to-Air Decoder', 'electronics', 690000, 799000, '📺', 'HD smart TV with built-in free-to-air decoder, YouTube and Netflix apps, and 2 HDMI ports.', true),
  ('solar-home-kit', 'Solar Home Kit (Panel, Battery, 4 Bulbs)', 'electronics', 450000, null, '☀️', '40W panel, battery, four LED bulbs and phone charging. Light your home without UMEME bills.', true),
  ('bluetooth-speaker', 'Portable Bluetooth Speaker', 'electronics', 95000, null, '🔊', 'Loud, clear sound with deep bass. 10-hour battery and FM radio.', false),
  ('kitenge-dress', 'Ladies'' Kitenge Dress', 'fashion', 75000, 90000, '👗', 'Handmade in Kampala from bright African print fabric. Sizes S to XXL.', true),
  ('mens-leather-shoes', 'Men''s Leather Shoes', 'fashion', 120000, null, '👞', 'Genuine leather office shoes, comfortable sole. Sizes 39 to 46.', true),
  ('gas-cooker-2-burner', '2-Burner Gas Cooker', 'home', 180000, null, '🔥', 'Stainless steel table-top gas cooker. Saves money compared to charcoal.', true),
  ('non-stick-saucepan-set', 'Non-Stick Saucepan Set (5 pieces)', 'home', 135000, 160000, '🍳', 'Five saucepans with glass lids. Easy to clean, works on gas and electric.', true),
  ('rice-super-25kg', 'Super Rice 25kg', 'groceries', 125000, null, '🍚', 'Premium long-grain rice, bag of 25kg.', true),
  ('cooking-oil-5l', 'Cooking Oil 5 Litres', 'groceries', 38000, null, '🫙', 'Pure vegetable cooking oil, cholesterol free.', true),
  ('shea-butter-body-lotion', 'Shea Butter Body Lotion 400ml', 'beauty', 22000, null, '🧴', 'Made with natural shea butter from northern Uganda. Keeps skin soft all day.', true),
  ('hair-food-and-oil-set', 'Hair Food & Oil Set', 'beauty', 30000, 36000, '💆', 'Nourishing hair food and growth oil for natural and relaxed hair.', true)
on conflict (slug) do nothing;
