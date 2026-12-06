const express = require("express");
const cors = require("cors");
const multer = require("multer");
const app = express();
const Joi = require("joi");
const mongoose = require("mongoose");
require("dotenv").config();
app.use("/uploads", express.static("uploads"))
app.use(express.static("public"));
app.use(express.json());
app.use(cors());

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "./public/review-imgs/");
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname);
    },
  });
  
const upload = multer({ storage: storage });

// in class 12/1
mongoose
  .connect(process.env.MONGODB_URI)
  .then(()=>{
    console.log(process.env.MONGODB_URI + " here");
    console.log("connected to mongodb");
  })
  .catch((error)=> {
    console.log("couldn't connect to mongodb",error);
  });

const menuSchema = new mongoose.Schema({
    name: String,
    restaurant: String,
    review: String,
    stars: Number,
    month: Number,
    day: Number,
    year: Number,
    link: String,
    src: String
});

const Menu = mongoose.model("Menu", menuSchema);

// TO DO (MENUS) CAN COPY JSON FILE
let Reviews = [
    {
        "id": 1,
        "name": "John Regan",
        "restaurant": "Tacos Locos",
        "review": "Tacos Locos nails that perfect blend of lively energy and laid-back comfort, making it a spot you actually want to hang around in. The warm lighting and colorful ...",
        "stars": 4,
        "month": 8,
        "day": 13,
        "year": 2026,
        "link": "https://www.yelp.com/biz/tacos-loco-and-grill-west-columbia",
        "src": "review-imgs/tacos.png"
    },
    {
        "id": 2,
        "name": "Lindsay Manalang",
        "restaurant": "Inakaya",
        "review": "Inakaya delivers the kind of atmosphere that feels almost transported straight from a quiet Tokyo side street—soft lantern lighting, ...",
        "stars": 5,
        "month": 8,
        "day": 11,
        "year": 2026,
        "link": "https://inakayasushi.com/",
        "src": "review-imgs/ramen.png"
    },
    {
        "id": 3,
        "name": "Jacqueline Nguyen",
        "restaurant": "Inakaya",
        "review": "This place felt completely different from any place I’ve eaten before. It was my first time at a sushi bar. I was surprised by how fresh and clean ...",
        "stars": 5,
        "month": 7,
        "day": 3,
        "year": 2026,
        "link": "https://inakayasushi.com/",
        "src": "review-imgs/sushi.png"
    },
    {
        "id": 4,
        "name": "Courtney Thomas",
        "restaurant": "Cava",
        "review": "I think Cava is a decent option when I want something quick and healthier than typical fast food. The ingredients are fresh and there are plenty of choices ...",
        "stars": 3, 
        "month": 6,
        "day": 28,
        "year": 2026,
        "link": "https://cava.com/",
        "src": "review-imgs/cava.png"
    },
    {
        "id": 5,
        "name": "Ashlynn Weaver",
        "restaurant": "Saluda's Restaurant",
        "review": "The atmosphere feels upscale and is great for special occasions. Food was well-prepared and the service was friendly. It's definitely a solid choice for dinner in Five Points ...",
        "stars": 4, 
        "month": 4,
        "day": 20,
        "year": 2026,
        "link": "https://www.saludas.com/",
        "src": "review-imgs/saludas.png"
    },
    {
        "id": 6,
        "name": "Mori Jin",
        "restaurant": "BackStreets Grill",
        "review": "The food and drinks are very good. The staff makes it worth it, such a lively crowd, and just a super chill sports-bar. I will definetely come back soon. ...",
        "stars": 5, 
        "month": 3,
        "day": 7,
        "year": 2026,
        "link": "https://www.backstreetsgrill.com/",
        "src": "review-imgs/backstreet.png"
    },
    {
        "id": 7,
        "name": "Olivia Fitzgerald",
        "restaurant": "Tios Mexican Cafe",
        "review": "I am quite disappointed for the food. I order 3 steak tacos and they were bland, not filled, and overpriced for about $4 a taco. My friend also ordered a taco bowl, it was cold and not fresh. Don't go ...",
        "stars": 2, 
        "month": 3,
        "day": 1,
        "year": 2026,
        "link": "https://tiossc.com/",
        "src": "review-imgs/tios.png"
    },
    {
        "id": 8,
        "name": "Marquiez Carter",
        "restaurant": "Lizard's Thicket",
        "review": "Old fashioned diner experience. The staff provided frequent and excellent service. The food was solid but not exciting. The very large menu had lots of options. Fried chicken...",
        "stars": 4, 
        "month": 2,
        "day": 21,
        "year": 2026,
        "link": "https://www.lizardsthicket.com/",
        "src": "review-imgs/lizards.png"
    }
    
]

// validation for everything (img/src doesn't require it)
const validateReview = (review) => {
    const schema = Joi.object({
        _id: Joi.allow(""),
        name: Joi.string().required(),
        restaurant: Joi.string().required(),
        review: Joi.string().required(),
        stars: Joi.number().required(),
        month: Joi.number().required(),
        day: Joi.number().required(),
        year: Joi.number().required(),
        link: Joi.string().required(),
    });

    return schema.validate(review);
};

// landing page
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// get request 
app.get("/api/reviews", async (req,res)=>{
    const reviews = await Menu.find();
    res.send(reviews);
});

// post request 
app.post("/api/reviews", upload.single("src"), async (req, res) => {

    // validate the request
    const result = validateReview(req.body);

    if (result.error) {
        res.status(400).send(result.error.details[0].message);
        return;
    }

    // make a review object
    let review = new Menu({
        name: req.body.name,
        restaurant: req.body.restaurant,
        review: req.body.review,
        stars: req.body.stars,
        month: req.body.month,
        day: req.body.day,
        year: req.body.year,
        link: req.body.link,
    })

    // add the image to the review object
    if (req.file) {
        review.src = "review-imgs/" + req.file.filename;
    }

    // add to the Reviews list
    const newReview = await review.save();

    // tell frontend it was a success
    res.status(200).send(newReview);
})

app.put("/api/reviews/:id", upload.single("src"), async (req, res) => {
    // validate new data
    const result = validateReview(req.body);

    // says if the response is no good
    if (result.error) {
        res.status(400).send(result.error.details[0].message);
        return;
    }

    // make a review object
    let fieldsToUpdate = {
        name: req.body.name,
        restaurant: req.body.restaurant,
        review: req.body.review,
        stars: req.body.stars,
        month: req.body.month,
        day: req.body.day,
        year: req.body.year,
        link: req.body.link,
    }

    // change the img specifically
    if (req.file) {
        fieldsToUpdate.src = "review-imgs/" + req.file.filename;
    }

    const wentThrough = await Menu.updateOne(
        {_id: req.params.id},
        fieldsToUpdate
    );

    // send this back to the user
    res.status(200).send(wentThrough);
})

app.delete("/api/reviews/:id", async (req, res) => {
    const review = await Menu.findByIdAndDelete(req.params.id);
    res.status(200).send(review);
})

//listen for incoming requests
app.listen(3001, ()=>{
  console.log("Server is up and running");
});