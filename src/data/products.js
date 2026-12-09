export const categories = [
  { name: 'Fruits', emoji: '🍊', color: '#fff0d6' },
  { name: 'Vegetables', emoji: '🥑', color: '#e6f4dd' },
  { name: 'Dairy & Eggs', emoji: '🥛', color: '#e5f1ff' },
  { name: 'Snacks', emoji: '🍿', color: '#fff0e7' },
  { name: 'Beverages', emoji: '🥤', color: '#f1eaff' },
  { name: 'Bakery', emoji: '🥐', color: '#f8ead8' },
  { name: 'Personal Care', emoji: '🧴', color: '#ffe9ef' },
  { name: 'Household', emoji: '🧼', color: '#e4f6f2' },
  { name: 'Staples', emoji: '🍚', color: '#f3edda' },
]

export const products = [
  { id: 1, name: 'Fresh Bananas', detail: '6 pcs · approx. 700 g', category: 'Fruits', price: 42, originalPrice: 55, image: 'photo-1571771894821-ce9b6c11b08e', badge: '24% OFF' },
  { id: 2, name: 'Shimla Apples', detail: '4 pcs · approx. 500 g', category: 'Fruits', price: 119, originalPrice: 145, image: 'photo-1560806887-1e4cd0b6cbd6', badge: '18% OFF' },
  { id: 3, name: 'Sweet Oranges', detail: '4 pcs · approx. 600 g', category: 'Fruits', price: 69, originalPrice: 80, image: 'photo-1547514701-42782101795e' },
  { id: 4, name: 'Amul Malai Paneer', detail: '200 g · soft & fresh', category: 'Dairy & Eggs', price: 105, originalPrice: 120, image: 'photo-1631452180519-c014fe946bc7', badge: '12% OFF' },
  { id: 5, name: 'Red Tomatoes', detail: '500 g · locally grown', category: 'Vegetables', price: 28, originalPrice: 35, image: 'photo-1546094096-0df4bcaaa337', badge: '20% OFF' },
  { id: 6, name: 'Farm Potatoes', detail: '1 kg · fresh harvest', category: 'Vegetables', price: 36, image: 'photo-1518977676601-b53f82aba655' },
  { id: 7, name: 'Red Onions', detail: '1 kg · medium size', category: 'Vegetables', price: 42, originalPrice: 48, image: 'photo-1508747703725-719777637510' },
  { id: 8, name: 'India Gate Basmati Rice', detail: '1 kg · classic everyday', category: 'Staples', price: 89, image: 'photo-1586201375761-83865001e31c' },
  { id: 9, name: 'Amul Taaza Milk', detail: '500 ml · pouch', category: 'Dairy & Eggs', price: 29, image: 'photo-1563636619-e9143da7973b' },
  { id: 10, name: 'Mother Dairy Curd', detail: '400 g · tub', category: 'Dairy & Eggs', price: 45, originalPrice: 50, image: 'photo-1488477181946-6428a0291777', badge: '10% OFF' },
  { id: 11, name: 'Farm Fresh Eggs', detail: '6 pcs · protein rich', category: 'Dairy & Eggs', price: 54, image: 'photo-1518569656558-1f25e69d93d7' },
  { id: 12, name: 'Amul Butter', detail: '100 g · salted', category: 'Dairy & Eggs', price: 58, image: 'photo-1589985270826-4b7bb135bc9d' },
  { id: 13, name: "Lay's Classic Salted", detail: '50 g · pack of 1', category: 'Snacks', price: 20, image: 'photo-1566478989037-eec170784d0b' },
  { id: 14, name: 'Good Day Biscuits', detail: '150 g · cashew cookies', category: 'Snacks', price: 35, image: 'photo-1558961363-fa8fdf82db35' },
  { id: 15, name: 'Maggi Masala Noodles', detail: 'Pack of 2 · 140 g', category: 'Snacks', price: 28, image: 'photo-1569718212165-3a8278d5f624' },
  { id: 16, name: 'Classic Salted Peanuts', detail: '100 g · roasted', category: 'Snacks', price: 49, image: 'photo-1567892737950-30c4db37cd89' },
  { id: 17, name: 'Coca-Cola', detail: '750 ml · chilled', category: 'Beverages', price: 40, image: 'photo-1554866585-cd94860890b7' },
  { id: 18, name: 'Real Orange Juice', detail: '1 L · no added colour', category: 'Beverages', price: 110, originalPrice: 125, image: 'photo-1600271886742-f049cd451bba', badge: '12% OFF' },
  { id: 19, name: 'Brown Bread', detail: '400 g · whole wheat', category: 'Bakery', price: 48, image: 'photo-1509440159596-0249088772ff' },
  { id: 20, name: 'Butter Croissants', detail: '2 pcs · freshly baked', category: 'Bakery', price: 75, image: 'photo-1555507036-ab1f4038808a' },
  { id: 21, name: 'Gentle Hand Wash', detail: '200 ml · aloe vera', category: 'Personal Care', price: 89, image: 'photo-1608248543803-ba4f8c70ae0b' },
  { id: 22, name: 'Daily Shampoo', detail: '180 ml · nourishing care', category: 'Personal Care', price: 125, image: 'photo-1608248543803-ba4f8c70ae0b' },
  { id: 23, name: 'Dishwash Liquid', detail: '500 ml · lemon fresh', category: 'Household', price: 99, image: 'photo-1585421514284-efb74c2b69ba' },
  { id: 24, name: 'Aashirvaad Whole Wheat Atta', detail: '1 kg · chakki fresh', category: 'Staples', price: 65, image: 'photo-1627485937980-221c88ac04f9' },
]

export const imageUrl = (photoId, width = 560) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=82`
