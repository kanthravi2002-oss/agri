require('dotenv').config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Product = require("./models/Product");
const User = require("./models/user");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/agrisales";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("Mongo error:", err));

const detailedDescriptions = {
  wheat: "Our Organic Wheat Seeds are sourced from certified organic farms focusing on sustainable practices. These seeds are specifically bred for high-yield performance in diverse climatic conditions, ensuring a robust harvest for small and medium-scale farmers. They are highly resistant to common cereal rusts and blights, reducing the need for chemical interventions. Each batch is tested for germination rates exceeding 95%, providing confidence in every sowing. These seeds are non-GMO and maintain the traditional nutty flavor of heirloom wheat varieties. Ideal for both artisan bread making and commercial flour production. By choosing these seeds, you support biodiversity and soil health. Packaged in moisture-resistant bags to maintain freshness for up to two seasons. Perfect for organic certification transition programs in rural agricultural zones.",
  rice: "These Premium Rice Seedlings are raised in controlled nursery environments to ensure maximum vigor and healthy root development. They are adapted for traditional puddle-transplanting methods as well as modern SRI (System of Rice Intensification) techniques. Our seedlings are treated with organic bio-stimulants to enhance early-stage growth and nutrient uptake efficiency. This variety is known for its long, aromatic grains and high milling recovery percentage. Resistant to bacterial leaf blight and stem borers, these seedlings provide a significant advantage in pest-prone areas. We ensure that each seedling bundle is delivered at the peak of its growth phase, typically 21-25 days after sowing. Suitable for diverse soil types ranging from clayey loams to alluvial plains. Farmers can expect a uniform crop stand and synchronous maturity across the field. Supports water-saving irrigation practices due to its robust root architecture.",
  npk: "Our Balanced NPK 20:20:20 Fertilizer is a water-soluble formulation designed for rapid nutrient absorption by a wide range of crops. It provides equal proportions of Nitrogen, Phosphorus, and Potassium, ensuring a healthy balance between leaf growth, root development, and fruit setting. This high-purity fertilizer is free from chlorides and harmful impurities, making it safe for sensitive crops and greenhouse environments. It can be applied through foliar spray, fertigation, or direct soil application, providing flexibility for various farming setups. Regular use promotes vibrant green foliage and enhances the plant's natural defense against environmental stress. The formula is enriched with essential micronutrients in chelated form for better availability to plants. It is ideal for correction of nutrient deficiencies during peak growth periods. The concentrate dissolves quickly without leaving residues that could clog irrigation equipment. Packaged in easy-to-handle bags with clear application guidelines for different crop stages.",
  corn: "This High-Yield Hybrid Corn is the result of years of selective breeding for superior grain quality and drought tolerance. It features a strong stalk and deep root system that prevents lodging during high winds and heavy rains. The ears are large, uniform, and filled to the tip with high-density kernels rich in starch and protein. Maturity is reached within 110-120 days, allowing for efficient crop rotation cycles. It shows excellent stay-green characteristics, providing high-quality fodder for livestock even after grain harvest. This hybrid is particularly suited for high-input agricultural systems where maximum output per acre is the primary goal. Resistant to maize lethal necrosis and common smut, ensuring crop safety throughout the season. The grain is easy to shell and has a long storage life under proper conditions. Ideal for both human consumption and industrial poultry feed production. Seeds are treated with a protective coating to prevent early-season soil-borne pathogens.",
  cow: "This premium livestock is a well-maintained, healthy individual with a documented history of vaccinations and veterinary care. It comes from a line known for high milk productivity and excellent temperament, making it easy to manage for both experienced and new dairy farmers. The animal has been raised on a balanced diet of high-quality forage and fortified concentrates to ensure peak physical condition. It exhibits a strong frame with well-supported udders and clear eyes, indicating overall health and vitality. We provide full health records including parasite control and hoof maintenance history. The animal is socialized and accustomed to standard milking equipment and handling procedures. Ideal for medium-scale dairy operations looking to improve their herd's average milk yield. Each animal is screened for common infectious diseases before listing. We also offer advice on proper housing and nutrition to ensure the animal thrives in its new environment. A robust investment for any agricultural business focusing on sustainable dairy production.",
  goat: "Our goats are selected for their hardiness and adaptability to diverse environmental conditions, from arid regions to lush pasture lands. They are known for rapid weight gain and high-quality meat or milk production, depending on the specific breed focus. Each animal is thoroughly vet-checked, dewormed, and vaccinated according to standard protocols. These goats have been raised in a clean, stress-free environment, ensuring they are docile and easy to handle. They are efficient foragers, capable of thriving on local greens and supplemental grains for optimal growth. Suitable for smallholders and large-scale commercial meat production alike. We ensure that only animals with good confirmation and reproductive potential are offered for sale. They are particularly resistant to common local respiratory and digestive issues. A great addition to any livestock farm looking for low-maintenance, high-return animals. Delivery includes a basic care guide to help you manage your new stock effectively."
};

const products = [
  { id: 1, name: "Organic Wheat Seeds", category: "seeds", price: 450, rating: 4.5, reviews: 128, image: "🌾", description: detailedDescriptions.wheat },
  { id: 2, name: "Rice Seedlings", category: "seedlings", price: 200, rating: 4.7, reviews: 95, image: "🍚", description: detailedDescriptions.rice },
  { id: 3, name: "NPK Fertilizer 20:20:20", category: "fertilizer", price: 350, rating: 4.4, reviews: 240, image: "🧪", description: detailedDescriptions.npk },
  { id: 4, name: "Corn Seeds Hybrid", category: "seeds", price: 500, rating: 4.6, reviews: 156, image: "🌽", description: detailedDescriptions.corn },
  { id: 5, name: "Urea Fertilizer", category: "fertilizer", price: 280, rating: 4.3, reviews: 189, image: "⚪", description: detailedDescriptions.npk },
  { id: 6, name: "Pesticide Spray", category: "pesticide", price: 320, rating: 4.5, reviews: 112, image: "🧴", description: detailedDescriptions.npk },
  { id: 7, name: "Soybean Seeds", category: "seeds", price: 420, rating: 4.4, reviews: 87, image: "🫘", description: detailedDescriptions.wheat },
  { id: 8, name: "Potassium Chloride", category: "fertilizer", price: 380, rating: 4.5, reviews: 134, image: "💎", description: detailedDescriptions.npk },
  { id: 9, name: "Holstein Cow", category: "Cow", price: 45000, rating: 4.6, reviews: 34, image: "https://raw.githubusercontent.com/Murali-33/Agriculture/refs/heads/main/agriculture/src/assets/cow%20(1).avif", description: detailedDescriptions.cow },
  { id: 10, name: "Local Goat", category: "Goat", price: 8000, rating: 4.4, reviews: 21, image: "https://raw.githubusercontent.com/Murali-33/Agriculture/main/agriculture/src/assets/goat%20(1).jpeg", description: detailedDescriptions.goat },
  { id: 18, name: "Boer Goat #2", category: "Goat", price: 9500, rating: 4.6, reviews: 12, image: "https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&q=80&w=800", description: detailedDescriptions.goat },
  { id: 19, name: "Dairy Goat #3", category: "Goat", price: 10500, rating: 4.7, reviews: 8, image: "https://raw.githubusercontent.com/Murali-33/Agriculture/main/agriculture/src/assets/goat%20(3).jpg", description: detailedDescriptions.goat },
  { id: 11, name: "Dairy Cow #2", category: "Cow", price: 43000, rating: 4.5, reviews: 18, image: "https://raw.githubusercontent.com/Murali-33/Agriculture/refs/heads/main/agriculture/src/assets/cow%20(2).avif", description: detailedDescriptions.cow },
];

const seedDB = async () => {
  try {
    // Clear existing
    await Product.deleteMany({});
    await User.deleteMany({});

    // Seed Products
    await Product.insertMany(products);
    console.log("Products seeded!");

    // Seed 3 Users
    const hashedPwd = await bcrypt.hash("password123", 10);
    const users = [
      { name: "User One", username: "user1", email: "user1@example.com", phone: "1111111111", password: hashedPwd, loginType: "username" },
      { name: "User Two", username: "user2", email: "user2@example.com", phone: "2222222222", password: hashedPwd, loginType: "email" },
      { name: "User Three", username: "user3", email: "user3@example.com", phone: "3333333333", password: hashedPwd, loginType: "mobile" },
    ];
    await User.insertMany(users);
    console.log("3 Users seeded!");

  } catch (err) {
    console.error(err);
  } finally {
    mongoose.connection.close();
  }
};

seedDB();
