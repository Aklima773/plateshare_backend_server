const express = require('express');
const app = express();
//mongodb cluster connect
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');  
const cors = require('cors');
const port = process.env.PORT || 3000;


// create middleware 
app.use(cors());
app.use(express.json())

//mongodb cluster connect
const uri = "mongodb+srv://plateshareUser:akter123@cluster0.vcvzka8.mongodb.net/?appName=Cluster0";

//mongodb client

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


app.get('/', (req, res) => {
  res.send('Hello World!')
})


//function for mongodatabase connect
async function run (){

  try{
    await client.connect();

    //create database folder
    const db = client.db('plateshare_db');

    const foodsCollection =db.collection('foods');

    //addfoods

    app.post('/addfoods', async(req,res)=>{

      const newFoods= req.body;

      const result = await 
      foodsCollection.insertOne(newFoods);

      res.send(result);
    })

    //getting foods for client

    app.get('/foods', async(req,res)=>{
      const cursor = 
      foodsCollection.find().sort({created_at: -1});
      const result = await cursor.toArray();

      res.send(result);

    })

    //getting foods by id
    app.get('/foods/:id', async(req,res)=>{
      const id = req.params.id;
      const query ={
        _id:new ObjectId(id)
      };

      const result = await 
       foodsCollection.findOne(query);
      res.send(result);

    })


    //updating foods
    app.patch('/foods/:id', async(req,res)=>{

      const id = req.params.id;
      const query ={_id: new ObjectId(id)};
      const updatedFood = req.body;
      

      // update data 
      const update ={
        $set:{
          food_name: updatedFood.food_name,
          food_quantity: updatedFood.food_quantity
        }


      }

      const result = await foodsCollection.updateOne(query,update)

      res.send(result);

    })

    //delete one
    app.delete('/foods/:id', async(req,res)=>{

      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await foodsCollection.deleteOne(query);
      res.send(result);
    })


    await client.db("admin").command({ping:1});
    console.log("pinged successfull");
  }

finally{

}


}

//function call

run().catch(console.dir)

//finish mongodb function 



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
