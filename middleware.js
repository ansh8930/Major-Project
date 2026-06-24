const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

module.exports.isLoggedin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;

        req.flash(
            "error",
            "You must be logged in first!"
        );

        return res.redirect("/login");
    }

    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }

    next();
};

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;

    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash(
            "error",
            "You are not the owner of this listing!"
        );
        return res.redirect(`/listings/${id}`);
    }

    next();
};
module.exports.validateListing = (req, res, next) => {
    console.log("BODY =", req.body);
    console.log("LISTING =", req.body.listing);

    let { error } = listingSchema.validate(req.body);

    if (error) {
        let errmsg = error.details
            .map((el) => el.message)
            .join(",");

        throw new ExpressError(400, errmsg);
    }

    next();
};
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);

    if (error) {
        let errmsg = error.details
            .map((el) => el.message)
            .join(",");

        throw new ExpressError(400, errmsg);
    }

    next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;

    let review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash(
            "error",
            "You are not the author of this review!"
        );
        return res.redirect(`/listings/${id}`);
    }

    next();
};