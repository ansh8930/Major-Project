const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review=require("./review.js");
const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
    minlength: 3,
    validate: {
      validator: v => isNaN(v),
      message: "Title must not be a number"
    }
  },

  description: {
    type: String,
    required: true,
    minlength: 10,
    validate: {
      validator: v => isNaN(v),
      message: "Description must not be only numbers"
    }
  },

  image: {
    filename: {
      type: String,
      default: "listingimage"
    },
    url: {
      type: String,
      default: "https://wallpaperaccess.com/full/8002022.jpg"
    }
  },

  price: {
    type: Number,
    required: true,
    min: 0
  },

  location: {
    type: String,
    required: true,
    validate: {
      validator: v => /^[A-Za-z\s,]+$/.test(v),
      message: "Location must contain only letters"
    }
  },

  country: {
    type: String,
    required: true,
    validate: {
      validator: v => /^[A-Za-z\s]+$/.test(v),
      message: "Country must contain only letters"
    }
  },
  geometry: {
  type: {
    type: String,
    enum: ["Point"],
    required: true,
  },
  coordinates: {
    type: [Number],
    required: true,
  },
},
  reviews:[
    {
      type:Schema.Types.ObjectId,
      ref:"Review",
    }
  ],
  owner:{
    type:Schema.Types.ObjectId,
    ref:"User"
  }
});
listingSchema.post("findOneAndDelete",async(listing)=>{
  if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
  }
});
const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;