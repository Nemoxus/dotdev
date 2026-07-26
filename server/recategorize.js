import mongoose from 'mongoose';
import Article from './src/models/Article.js';
import { categorize } from './src/scrapers/utils.js';
import dotenv from 'dotenv';

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const articles = await Article.find({});
  console.log(`Found ${articles.length} articles to process.`);

  let updatedCount = 0;
  for (const article of articles) {
    const newCategory = categorize(article.title, article.description);
    if (article.category !== newCategory) {
      article.category = newCategory;
      await article.save();
      updatedCount++;
    }
  }

  console.log(`Updated ${updatedCount} articles with new categories.`);
  process.exit(0);
}

run();
