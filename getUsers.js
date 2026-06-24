const mongoose = require("mongoose");
const User = require("./models/user"); // change path if needed

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");

  const users = await User.find({});
  console.log(users);

  process.exit();
}

main().catch(console.error);