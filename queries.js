

const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

const dbName = "plp_bookstore";
const collectionName = "books";

async function getCollection() {
  if (!client.isConnected && client.connect) {
    await client.connect();
  }
  const db = client.db(dbName);
  return db.collection(collectionName);
}

async function findAllBooks() {
  const col = await getCollection();
  return col.find({}).toArray();
}

async function findBooksByGenre(genre) {
  const col = await getCollection();
  return col.find({ genre }).toArray();
}

async function findBooksPublishedAfter(year) {
  const col = await getCollection();
  return col.find({ published_year: { $gt: year } }).toArray();
}

async function findBooksByAuthor(author) {
  const col = await getCollection();
  return col.find({ author }).toArray();
}

async function updatePriceByTitle(title, newPrice) {
  const col = await getCollection();
  return col.updateOne({ title }, { $set: { price: newPrice } });
}

async function deleteBookByTitle(title) {
  const col = await getCollection();
  return col.deleteOne({ title });
}
async function findInStockAndPublishedAfter(year) {
  const col = await getCollection();
  return col.find({ in_stock: true, published_year: { $gt: year } }).toArray();
}

async function projectionTitleAuthorPrice() {
  const col = await getCollection();
  return col.find({}, { projection: { title: 1, author: 1, price: 1, _id: 0 } }).toArray();
}

async function sortByPrice(order = 1) { // order: 1 = asc, -1 = desc
  const col = await getCollection();
  return col.find().sort({ price: order }).toArray();
}

async function paginate(page = 1, pageSize = 5) {
  const col = await getCollection();
  const skip = (page - 1) * pageSize;
  return col.find().skip(skip).limit(pageSize).toArray();
}
async function avgPriceByGenre() {
  const col = await getCollection();
  return col.aggregate([
    { $group: { _id: "$genre", averagePrice: { $avg: "$price" }, count: { $sum: 1 } } },
    { $sort: { averagePrice: -1 } }
  ]).toArray();
}

async function authorWithMostBooks() {
  const col = await getCollection();
  return col.aggregate([
    { $group: { _id: "$author", totalBooks: { $sum: 1 } } },
    { $sort: { totalBooks: -1 } },
    { $limit: 1 }
  ]).toArray();
}

async function groupByDecade() {
  const col = await getCollection();
  return col.aggregate([
    {
      $project: {
        title: 1,
        published_year: 1,
        decade: { $multiply: [{ $floor: { $divide: ["$published_year", 10] } }, 10] }
      }
    },
    { $group: { _id: "$decade", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]).toArray();
}
async function createIndexes() {
  const col = await getCollection();
  await col.createIndex({ title: 1 }, { name: "idx_title_1" });
  await col.createIndex({ author: 1, published_year: -1 }, { name: "idx_author_pubyear" });
  return "Indexes created";
}

async function explainFindByTitle(title) {
  const col = await getCollection();
  return col.find({ title }).explain("executionStats");
}
async function closeConnection() {
  await client.close();
}
async function runDemo() {
  try {
    console.log("Connecting to DB...");
    const all = await findAllBooks();
    console.log(`Total books found: ${all.length}`);

    console.log("\nSample (first 5) titles:");
    all.slice(0, 5).forEach((b, i) => console.log(`${i + 1}. ${b.title} — ${b.author}`));

    console.log("\nBooks in genre 'Fiction':");
    console.log(await findBooksByGenre("Fiction"));

    console.log("\nBooks published after 2010:");
    console.log(await findBooksPublishedAfter(2010));

    console.log("\nProjection (title, author, price):");
    console.log(await projectionTitleAuthorPrice());

    console.log("\nAverage price by genre (aggregation):");
    console.log(await avgPriceByGenre());

    console.log("\nAuthor with most books:");
    console.log(await authorWithMostBooks());

    console.log("\nGroup by decade:");
    console.log(await groupByDecade());

    console.log("\nCreating indexes (title, author+published_year)...");
    console.log(await createIndexes());

    console.log("\nExplain for a title search (executionStats):");
    const exampleTitle = all[0] ? all[0].title : "Nonexistent Title";
    const explain = await explainFindByTitle(exampleTitle);
    console.log(JSON.stringify(explain.executionStats || explain, null, 2));


  } catch (err) {
    console.error("Error in runDemo:", err);
  } finally {
    await closeConnection();
  }
}
