const express = require("express");
const cors = require("cors");
const multer = require("multer");
const app = express();
const Joi = require("joi");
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
        id: Joi.allow(""),
        name: Joi.string().min(3).required(),
        restaurant: Joi.string().min(3).required(),
        review: Joi.string().required(),
        stars: Joi.number().required(),
        month: Joi.number().required(),
        day: Joi.number().required(),
        year: Joi.number().required(),
        link: Joi.string().min(12).required(),
    });

    return schema.validate(review);
};

// landing page
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// get request 
app.get("/api/reviews", (req,res)=>{
    res.send(Reviews);
});

// post request 
app.post("/api/reviews", upload.single("src"), (req, res) => {

    console.log("prevalidation");
    console.log(req.body);
    // validate the request
    const result = validateReview(req.body);

    console.log("postvalidation")

    if (result.error) {
        res.status(400).send(result.error.details[0].message);
        return;
    }

    // make a review object
    const review = {
        id: Reviews.length + 1,
        name: req.body.name,
        restaurant: req.body.restaurant,
        review: req.body.review,
        stars: req.body.stars,
        month: req.body.month,
        day: req.body.day,
        year: req.body.year,
        link: req.body.link,
    }

    // add the image to the review object
    if (req.file) {
        review.src = "review-imgs/" + req.file.filename;
    }

    // add to the Reviews list
    Reviews.push(review);

    // tell frontend it was a success
    res.status(200).send(review);
})

app.put("/api/reviews/:id", upload.single("src"), (req, res) => {
    // find the review from the put requests
    let review = Reviews.find( (h) => h.id === parseInt(req.params.id) );

    // if the review isn't found, return to user
    if (!review) {
        res.status(400).send("Review with given id not found");
        return;
    }
    // validate new data
    const result = validateReview(req.body);

    // says if the response is no good
    if (result.error) {
        res.status(400).send(result.error.details[0].message);
        return;
    }

    // make the proper changes
    review.name = req.body.name;
    review.restaurant = req.body.restaurant;
    review.stars = req.body.stars;
    review.month = req.body.month;
    review.day = req.body.day;
    review.year = req.body.year;
    review.link = req.body.link;
    review.review = req.body.review;

    // change the img specifically
    if (req.file) {
        review.src = "review-imgs/" + req.file.filename;
    }

    // send this back to the user
    res.status(200).send(review);
})

app.delete("/api/reviews/:id", (req, res) => {
    const review = Reviews.find( (h) => h.id === parseInt(req.params.id) );

    if (!review) {
        res.status(404).send("The review with the given id was not found");
        return;
    }

    const index = Reviews.indexOf(review);
    Reviews.splice(index,1);
    res.status(200).send(review);
})

//listen for incoming requests
app.listen(3001, ()=>{
  console.log("Server is up and running");
});