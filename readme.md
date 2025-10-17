# PLP Bookstore – MongoDB Project

This project uses MongoDB to manage a bookstore database with a `books` collection. It includes inserting sample books and running various queries (CRUD, advanced queries, aggregations, and indexing).

1. Database & Collection
  Database Name:`plp_bookstore`
  Collection Name:`books`

2. Files in This Project
| File Name        | Purpose |
|------------------|---------|
| `insert_books.js` | Inserts sample book data into the `books` collection |
| `queries.js`      | Contains all the required MongoDB queries |
| `README.md`       | Instructions and setup guide |

3. How to Run the Files

 Option 1: Using MongoDB Shell (mongosh)
 Open your terminal
2. Connect to MongoDB:
mongosh

   Switch to the database:
use plp_bookstore

 Run the insert script:
load('insert_books.js')

1. Run the queries:
load('queries.js')

Option 2: Using MongoDB Compass
You can copy the queries manually into the **“Filter”**, **“Update”**, or **“Aggregation”** sections of Compass