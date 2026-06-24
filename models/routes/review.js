const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../../utils/wrapAsync.js");


const reviewController = require("../../controller/review.js");
const {
    validateReview,
    isLoggedin,
    isReviewAuthor
} = require("../../middleware.js");

// POST REVIEW
router.post(
    "/",
    isLoggedin,
    validateReview,
    wrapAsync(reviewController.createReview)
);

// DELETE REVIEW
router.delete(
    "/:reviewId",
    isLoggedin,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;