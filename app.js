if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const dbUrl = process.env.ATLASDB_URL;
const secret = process.env.SECRET || "mysupersecretcode";

const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

// ROUTERS
const listingRouter = require("./models/routes/listings.js");
const reviewRouter = require("./models/routes/review.js");
const userRouter = require("./models/routes/user.js");

// USER MODEL
const User = require("./models/user.js");

// ================= DATABASE =================

async function main() {
  await mongoose.connect(dbUrl);
}

main()
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.log(err));

// ================= MIDDLEWARE =================

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// ================= VIEW ENGINE =================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// ================= SESSION STORE =================

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret:process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("Mongo Session Store Error:", err);
});

// ================= SESSION CONFIG =================

const sessionOptions = {
  store: store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,

  cookie: {
    expires: new Date(
      Date.now() + 1000 * 60 * 60 * 24 * 3
    ),
    maxAge: 1000 * 60 * 60 * 24 * 3,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));

app.use(flash());

// ================= PASSPORT =================

app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy(User.authenticate())
);

passport.serializeUser(
  User.serializeUser()
);

passport.deserializeUser(
  User.deserializeUser()
);

// ================= FLASH MIDDLEWARE =================

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;

  next();
});

// ================= VALIDATION =================

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);

  if (error) {
    let errmsg = error.details
      .map((el) => el.message)
      .join(",");

    throw new ExpressError(400, errmsg);
  }

  next();
};

const validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);

  if (error) {
    let errmsg = error.details
      .map((el) => el.message)
      .join(",");

    throw new ExpressError(400, errmsg);
  }

  next();
};

// ================= ROUTES =================

// Demo User

app.get("/demouser", async (req, res) => {
  try {
    let fakeUser = new User({
      email: "student@gmail.com",
      username: "delta-student",
    });

    let registeredUser =
      await User.register(
        fakeUser,
        "helloworld"
      );

    res.send(registeredUser);

  } catch (err) {
    res.send(err.message);
  }
});

// Test Session

app.get("/test", (req, res) => {
  req.session.name = "Ansh";

  res.send("Session Working");
});

// Listing Routes

app.use("/listings", listingRouter);

// Review Routes

app.use("/listings/:id/reviews", reviewRouter);

// User Routes

app.use("/", userRouter);

// ================= 404 =================

app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

// ================= ERROR HANDLER =================

app.use((err, req, res, next) => {
  let {
    statusCode = 500,
    message = "Something went wrong"
  } = err;

  res
    .status(statusCode)
    .render("error.ejs", { err });
});

// ================= SERVER =================

const port = process.env.PORT || 8080;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});